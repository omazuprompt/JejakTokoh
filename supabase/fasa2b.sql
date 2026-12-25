-- =====================================================================
-- Jejak Tokoh: Fasa 2B (asas data inovasi). Jalankan dalam SQL Editor
-- SELEPAS schema.sql dan fasa1.sql. Selamat dijalankan semula.
--   Table : kekeliruan, ujian_kelas, ujian_kunci, ujian_keputusan, teroka_kemajuan
--   RPC   : simpan_sesi (dikemas kini F-14), status_ujian, jawab_ujian,
--           buka_ujian, simpan_teroka
-- Selepas fail ini, jalankan ujian-kunci.sql (kunci jawapan ujian).
-- =====================================================================

-- ---------- 1. Table ----------
create table if not exists public.kekeliruan (
  user_id uuid not null references public.profiles(id) on delete cascade,
  fakta_id text not null check (fakta_id ~ '^T-0[1-7]\.[a-z_]{3,20}$'),
  tokoh_dipilih text not null check (tokoh_dipilih ~ '^T-0[1-7]$'),
  kiraan int not null default 1 check (kiraan >= 1),
  updated_at timestamptz not null default now(),
  primary key (user_id, fakta_id, tokoh_dipilih),
  check (tokoh_dipilih <> split_part(fakta_id, '.', 1))
);

create table if not exists public.ujian_kelas (
  kelas_id uuid not null references public.kelas(id) on delete cascade,
  jenis text not null check (jenis in ('pra','pasca')),
  dibuka boolean not null default false,
  dibuka_pada timestamptz,
  ditutup_pada timestamptz,
  dikemas_oleh uuid references public.profiles(id) on delete set null,
  primary key (kelas_id, jenis)
);

create table if not exists public.ujian_kunci (
  item_id text primary key check (item_id ~ '^U[45]-[0-9]{2}$'),
  set_ujian text not null check (set_ujian in ('t4','t5')),
  fakta_id text not null check (fakta_id ~ '^T-0[1-7]\.[a-z_]{3,20}$'),
  bil_pilihan smallint not null check (bil_pilihan between 2 and 4),
  jawapan smallint not null,
  check (jawapan >= 0 and jawapan < bil_pilihan)
);

create table if not exists public.ujian_keputusan (
  user_id uuid not null references public.profiles(id) on delete cascade,
  jenis text not null check (jenis in ('pra','pasca')),
  set_ujian text not null check (set_ujian in ('t4','t5')),
  skor smallint not null check (skor >= 0),
  jumlah smallint not null check (jumlah between 1 and 40),
  jawapan jsonb not null,
  tempoh_saat int not null check (tempoh_saat between 1 and 7200),
  created_at timestamptz not null default now(),
  primary key (user_id, jenis),
  check (skor <= jumlah)
);

create table if not exists public.teroka_kemajuan (
  user_id uuid not null references public.profiles(id) on delete cascade,
  tokoh_id text not null check (tokoh_id ~ '^T-0[1-7]$'),
  peringkat_siap smallint not null default 0 check (peringkat_siap between 0 and 5),
  selesai_pada timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, tokoh_id)
);

-- ---------- 2. Kuasa ----------
revoke all on public.kekeliruan, public.ujian_kelas, public.ujian_kunci,
  public.ujian_keputusan, public.teroka_kemajuan from anon, authenticated;
grant select on public.kekeliruan, public.ujian_kelas, public.ujian_keputusan,
  public.teroka_kemajuan to authenticated;
-- ujian_kunci: TIADA grant kepada authenticated. Hanya RPC (security definer).
-- service_role mesti diberi secara jelas dalam projek ini.
grant all on public.kekeliruan, public.ujian_kelas, public.ujian_kunci,
  public.ujian_keputusan, public.teroka_kemajuan to service_role;

-- ---------- 3. Row Level Security ----------
do $$
declare t text;
begin
  foreach t in array array['kekeliruan','ujian_keputusan','teroka_kemajuan'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', t || '_select', t);
    execute format($p$create policy %I on public.%I for select to authenticated
      using (user_id = auth.uid() or public.peranan_saya() = 'admin' or public.guru_pelajar(user_id))$p$,
      t || '_select', t);
  end loop;
end $$;

alter table public.ujian_kelas enable row level security;
drop policy if exists ujian_kelas_select on public.ujian_kelas;
create policy ujian_kelas_select on public.ujian_kelas for select to authenticated using (
  public.peranan_saya() = 'admin' or public.guru_kelas(kelas_id) or kelas_id = public.kelas_saya()
);

alter table public.ujian_kunci enable row level security;  -- tiada policy: tertutup sepenuhnya

-- ---------- 4. RPC ----------
-- ---------- S-08: simpan sesi (BSD 7.1), dikemas kini F-14 ----------
create or replace function public.simpan_sesi(
  p_permainan text, p_skop text, p_jumlah int, p_betul int, p_tempoh int, p_keputusan jsonb
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_hari date := public.hari_ini_my();
  v_pelajar public.profiles%rowtype;
  v_stat public.statistik_pelajar%rowtype;
  v_item jsonb;
  v_fakta text;
  v_betul_item boolean;
  v_xp int;
  v_xp_hari int;
  v_selang int[] := array[0, 1, 3, 7, 14];   -- kotak 1 hingga 5 (BSD 7.2)
  v_lencana text[] := '{}';
  v_kod text;
begin
  -- 1. Sahkan pemanggil
  select * into v_pelajar from public.profiles where id = v_uid;
  if v_uid is null or not found or v_pelajar.role <> 'pelajar' or not v_pelajar.aktif then
    raise exception 'Tiada kebenaran.' using errcode = '42501';
  end if;
  if not v_pelajar.kebenaran_penjaga then
    raise exception 'Akaun belum diaktifkan.' using errcode = '42501';
  end if;

  -- 2. Sahkan input
  if p_permainan is null or p_permainan not in ('siapa_aku','padan_fakta','garis_masa','benar_salah','ulang_kaji')
     or p_skop is null or p_skop not in ('t4','t5','semua')
     or p_jumlah is null or p_jumlah not between 1 and 20
     or p_betul is null or p_betul not between 0 and p_jumlah
     or p_tempoh is null or p_tempoh > 3600 then
    raise exception 'Input tidak sah.' using errcode = '22023';
  end if;
  if p_tempoh < p_jumlah * 2 then
    raise exception 'Sesi terlalu pantas.' using errcode = '22023';
  end if;

  -- 3. Sahkan p_keputusan
  if p_keputusan is null or jsonb_typeof(p_keputusan) <> 'array' or jsonb_array_length(p_keputusan) > 20 then
    raise exception 'Input tidak sah.' using errcode = '22023';
  end if;
  for v_item in select * from jsonb_array_elements(p_keputusan) loop
    if jsonb_typeof(v_item) <> 'object'
       or jsonb_typeof(v_item->'fakta_id') is distinct from 'string'
       or jsonb_typeof(v_item->'betul') is distinct from 'boolean'
       or (v_item->>'fakta_id') !~ '^T-0[1-7]\.[a-z_]{3,20}$'
       or not ((v_item->>'fakta_id') = any (public.fakta_sah())) then
      raise exception 'Input tidak sah.' using errcode = '22023';
    end if;
  end loop;

  -- Kunci baris statistik supaya dua sesi serentak tidak melepasi had harian
  insert into public.statistik_pelajar (user_id) values (v_uid) on conflict do nothing;
  select * into v_stat from public.statistik_pelajar where user_id = v_uid for update;

  -- 4. Kira XP dan had harian 600
  v_xp := p_betul * 10 + 20 + case when p_betul = p_jumlah then 30 else 0 end;
  select coalesce(sum(xp), 0) into v_xp_hari from public.sesi_main
   where user_id = v_uid and (created_at at time zone 'Asia/Kuala_Lumpur')::date = v_hari;
  v_xp := least(v_xp, greatest(0, 600 - v_xp_hari));

  -- 5. Simpan sesi
  insert into public.sesi_main (user_id, permainan, skop, jumlah_soalan, betul, tempoh_saat, xp)
  values (v_uid, p_permainan, p_skop, p_jumlah, p_betul, p_tempoh, v_xp);

  -- 6. Leitner (BSD 7.2)
  for v_item in select * from jsonb_array_elements(p_keputusan) loop
    v_fakta := v_item->>'fakta_id';
    v_betul_item := (v_item->>'betul')::boolean;
    insert into public.kemajuan_fakta as k (user_id, fakta_id, kotak, due_date, betul, salah, updated_at)
    values (v_uid, v_fakta,
            case when v_betul_item then 2 else 1 end,
            v_hari + case when v_betul_item then v_selang[2] else 0 end,
            case when v_betul_item then 1 else 0 end,
            case when v_betul_item then 0 else 1 end,
            now())
    on conflict (user_id, fakta_id) do update set
      kotak    = case when v_betul_item then least(k.kotak + 1, 5) else 1 end,
      due_date = v_hari + case when v_betul_item then v_selang[least(k.kotak + 1, 5)] else 0 end,
      betul    = k.betul + case when v_betul_item then 1 else 0 end,
      salah    = k.salah + case when v_betul_item then 0 else 1 end,
      updated_at = now();
  end loop;

  -- 6b. Peta Kekeliruan (F-14): rekod tokoh yang dipilih bagi jawapan salah.
  --     Medan "pilihan" pilihan sahaja: tiada atau tidak sah = diabaikan.
  for v_item in select * from jsonb_array_elements(p_keputusan) loop
    if not (v_item->>'betul')::boolean
       and jsonb_typeof(v_item->'pilihan') = 'string'
       and (v_item->>'pilihan') ~ '^T-0[1-7]$'
       and (v_item->>'pilihan') <> split_part(v_item->>'fakta_id', '.', 1) then
      insert into public.kekeliruan as k (user_id, fakta_id, tokoh_dipilih, kiraan, updated_at)
      values (v_uid, v_item->>'fakta_id', v_item->>'pilihan', 1, now())
      on conflict (user_id, fakta_id, tokoh_dipilih) do update set kiraan = k.kiraan + 1, updated_at = now();
    end if;
  end loop;

  -- 7. Statistik dan streak (BSD 7.3)
  v_stat.streak_semasa := case
    when v_stat.tarikh_main_akhir = v_hari then greatest(v_stat.streak_semasa, 1)
    when v_stat.tarikh_main_akhir = v_hari - 1 then v_stat.streak_semasa + 1
    else 1 end;
  v_stat.jumlah_xp := v_stat.jumlah_xp + v_xp;
  v_stat.jumlah_sesi := v_stat.jumlah_sesi + 1;
  update public.statistik_pelajar set
    jumlah_xp = v_stat.jumlah_xp,
    level = 1 + v_stat.jumlah_xp / 200,
    jumlah_sesi = v_stat.jumlah_sesi,
    streak_semasa = v_stat.streak_semasa,
    streak_terpanjang = greatest(streak_terpanjang, v_stat.streak_semasa),
    tarikh_main_akhir = v_hari
  where user_id = v_uid;

  -- 8. Lencana (BSD 7.4)
  foreach v_kod in array array_remove(array[
    'pertama',
    case when v_stat.streak_semasa >= 3 then 'streak3' end,
    case when v_stat.streak_semasa >= 7 then 'streak7' end,
    case when p_jumlah >= 5 and p_betul = p_jumlah then 'sempurna' end,
    case when p_skop = 't4' and p_jumlah >= 5 and p_betul * 5 >= p_jumlah * 4 then 'empat_imam' end,
    case when p_skop = 't5' and p_jumlah >= 5 and p_betul * 5 >= p_jumlah * 4 then 'tokoh_islam' end,
    case when v_stat.jumlah_sesi >= 10 then 'rajin' end
  ], null) loop
    insert into public.lencana_pelajar (user_id, kod) values (v_uid, v_kod) on conflict do nothing;
    if found then v_lencana := v_lencana || v_kod; end if;
  end loop;

  -- 9. Pulang keputusan
  return jsonb_build_object(
    'xp_diperoleh', v_xp,
    'jumlah_xp', v_stat.jumlah_xp,
    'level', 1 + v_stat.jumlah_xp / 200,
    'streak_semasa', v_stat.streak_semasa,
    'lencana_baharu', to_jsonb(v_lencana));
end $$;


-- ---------- S-04 / S-19: status ujian untuk pelajar ----------
create or replace function public.status_ujian() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  v_p public.profiles%rowtype;
begin
  select * into v_p from public.profiles where id = auth.uid();
  if not found or v_p.role <> 'pelajar' or not v_p.aktif then
    raise exception 'Tiada kebenaran.' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'jenis', j.jenis,
      'dibuka', coalesce(u.dibuka, false),
      'sudah_jawab', exists (select 1 from public.ujian_keputusan r where r.user_id = v_p.id and r.jenis = j.jenis))
      order by j.urut)
    from (values ('pra', 1), ('pasca', 2)) as j(jenis, urut)
    left join public.ujian_kelas u on u.kelas_id = v_p.kelas_id and u.jenis = j.jenis
  ), '[]'::jsonb);
end $$;

-- ---------- S-19: jawab ujian (markah dikira server) ----------
create or replace function public.jawab_ujian(p_jenis text, p_jawapan jsonb, p_tempoh int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_p public.profiles%rowtype;
  v_set text;
  v_item jsonb;
  v_kunci public.ujian_kunci%rowtype;
  v_pilihan int;
  v_skor int := 0;
  v_jumlah int;
  v_simpan jsonb := '[]'::jsonb;
  v_lihat text[] := '{}';
begin
  select * into v_p from public.profiles where id = auth.uid();
  if not found or v_p.role <> 'pelajar' or not v_p.aktif then
    raise exception 'Tiada kebenaran.' using errcode = '42501';
  end if;
  if not v_p.kebenaran_penjaga then
    raise exception 'Akaun belum diaktifkan.' using errcode = '42501';
  end if;
  if p_jenis is null or p_jenis not in ('pra','pasca') or p_tempoh is null or p_tempoh not between 1 and 7200 then
    raise exception 'Input tidak sah.' using errcode = '22023';
  end if;
  if not exists (select 1 from public.ujian_kelas
                 where kelas_id = v_p.kelas_id and jenis = p_jenis and dibuka) then
    raise exception 'Ujian tidak dibuka.' using errcode = '42501';
  end if;
  if exists (select 1 from public.ujian_keputusan where user_id = v_p.id and jenis = p_jenis) then
    raise exception 'Ujian sudah dijawab.' using errcode = '23505';
  end if;

  select case k.tingkatan when 4 then 't4' else 't5' end into v_set
    from public.kelas k where k.id = v_p.kelas_id;
  select count(*) into v_jumlah from public.ujian_kunci where set_ujian = v_set;
  if v_set is null or v_jumlah = 0 then
    raise exception 'Ujian belum disediakan.' using errcode = '22023';
  end if;

  if p_jawapan is null or jsonb_typeof(p_jawapan) <> 'array' or jsonb_array_length(p_jawapan) <> v_jumlah then
    raise exception 'Input tidak sah.' using errcode = '22023';
  end if;
  for v_item in select * from jsonb_array_elements(p_jawapan) loop
    if jsonb_typeof(v_item) <> 'object' or jsonb_typeof(v_item->'item_id') is distinct from 'string'
       or (v_item->>'item_id') = any (v_lihat) then
      raise exception 'Input tidak sah.' using errcode = '22023';
    end if;
    select * into v_kunci from public.ujian_kunci where item_id = v_item->>'item_id' and set_ujian = v_set;
    if not found then raise exception 'Input tidak sah.' using errcode = '22023'; end if;
    v_lihat := v_lihat || (v_item->>'item_id');
    -- pilihan: indeks asal (0 hingga bil_pilihan - 1) atau null jika tidak dijawab
    if v_item->'pilihan' is null or jsonb_typeof(v_item->'pilihan') = 'null' then
      v_pilihan := null;
    elsif jsonb_typeof(v_item->'pilihan') = 'number'
          and (v_item->>'pilihan') ~ '^[0-9]$'
          and (v_item->>'pilihan')::int < v_kunci.bil_pilihan then
      v_pilihan := (v_item->>'pilihan')::int;
    else
      raise exception 'Input tidak sah.' using errcode = '22023';
    end if;
    if v_pilihan = v_kunci.jawapan then v_skor := v_skor + 1; end if;
    -- medan "betul" dari client diabaikan; server isi sendiri
    v_simpan := v_simpan || jsonb_build_object('item_id', v_kunci.item_id, 'pilihan', v_pilihan,
                                               'betul', coalesce(v_pilihan = v_kunci.jawapan, false));
  end loop;

  insert into public.ujian_keputusan (user_id, jenis, set_ujian, skor, jumlah, jawapan, tempoh_saat)
  values (v_p.id, p_jenis, v_set, v_skor, v_jumlah, v_simpan, p_tempoh);

  return jsonb_build_object('skor', v_skor, 'jumlah', v_jumlah);
end $$;

-- ---------- S-20: buka / tutup ujian ----------
create or replace function public.buka_ujian(p_kelas uuid, p_jenis text, p_buka boolean) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_peranan public.peranan := public.peranan_saya();
  v_nama text;
begin
  if p_kelas is null or p_jenis is null or p_jenis not in ('pra','pasca') or p_buka is null then
    raise exception 'Input tidak sah.' using errcode = '22023';
  end if;
  select nama into v_nama from public.kelas where id = p_kelas;
  if not found or not (v_peranan = 'admin' or (v_peranan = 'guru' and public.guru_kelas(p_kelas))) then
    raise exception 'Tiada kebenaran.' using errcode = '42501';
  end if;

  insert into public.ujian_kelas as u (kelas_id, jenis, dibuka, dibuka_pada, ditutup_pada, dikemas_oleh)
  values (p_kelas, p_jenis, p_buka,
          case when p_buka then now() end, case when not p_buka then now() end, auth.uid())
  on conflict (kelas_id, jenis) do update set
    dibuka = p_buka,
    dibuka_pada = case when p_buka then coalesce(u.dibuka_pada, now()) else u.dibuka_pada end,
    ditutup_pada = case when p_buka then null else now() end,
    dikemas_oleh = auth.uid();

  insert into public.log_audit (actor_id, tindakan, sasaran)
  values (auth.uid(), case when p_buka then 'buka_ujian_' else 'tutup_ujian_' end || p_jenis, v_nama);
end $$;

-- ---------- S-22 (Fasa 4B): simpan kemajuan Mod Teroka ----------
create or replace function public.simpan_teroka(p_tokoh text, p_peringkat int, p_jumlah_peringkat int) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_p public.profiles%rowtype;
begin
  select * into v_p from public.profiles where id = auth.uid();
  if not found or v_p.role <> 'pelajar' or not v_p.aktif then
    raise exception 'Tiada kebenaran.' using errcode = '42501';
  end if;
  if not v_p.kebenaran_penjaga then
    raise exception 'Akaun belum diaktifkan.' using errcode = '42501';
  end if;
  if p_tokoh is null or p_tokoh !~ '^T-0[1-7]$' or p_jumlah_peringkat is null or p_jumlah_peringkat not between 1 and 5
     or p_peringkat is null or p_peringkat not between 1 and p_jumlah_peringkat then
    raise exception 'Input tidak sah.' using errcode = '22023';
  end if;
  insert into public.teroka_kemajuan as t (user_id, tokoh_id, peringkat_siap, selesai_pada, updated_at)
  values (v_p.id, p_tokoh, p_peringkat, case when p_peringkat = p_jumlah_peringkat then now() end, now())
  on conflict (user_id, tokoh_id) do update set
    peringkat_siap = greatest(t.peringkat_siap, p_peringkat),
    selesai_pada = coalesce(t.selesai_pada, case when p_peringkat = p_jumlah_peringkat then now() end),
    updated_at = now();
end $$;

-- ---------- 5. Kuasa RPC ----------
revoke execute on function
  public.simpan_sesi(text, text, int, int, int, jsonb), public.status_ujian(),
  public.jawab_ujian(text, jsonb, int), public.buka_ujian(uuid, text, boolean),
  public.simpan_teroka(text, int, int)
  from public, anon;
grant execute on function
  public.simpan_sesi(text, text, int, int, int, jsonb), public.status_ujian(),
  public.jawab_ujian(text, jsonb, int), public.buka_ujian(uuid, text, boolean),
  public.simpan_teroka(text, int, int)
  to authenticated, service_role;

-- ---------- 6. Semakan ----------
select c.relname as table_name, c.relrowsecurity as rls_aktif,
       has_table_privilege('authenticated', c.oid, 'select') as pelajar_guru_boleh_baca,
       has_table_privilege('service_role', c.oid, 'select') as service_role_boleh_baca
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relname in
  ('kekeliruan','ujian_kelas','ujian_kunci','ujian_keputusan','teroka_kemajuan')
order by 1;
