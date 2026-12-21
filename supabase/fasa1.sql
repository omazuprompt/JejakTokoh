-- =====================================================================
-- Jejak Tokoh: Fasa 1 (RPC). Jalankan dalam SQL Editor SELEPAS schema.sql.
-- Selamat dijalankan semula (create or replace).
--   selesai_tukar_kata_laluan()   S-02
--   tanda_kebenaran(uuid, bool)   S-14
--   simpan_sesi(...)              S-08 (BSD 7.1 hingga 7.4), dibina awal
--                                 supaya ujian 1.8 boleh dibuat
-- =====================================================================

-- Senarai fakta_id yang sah (dijana daripada data/tokoh.json).
-- Jika tokoh.json diubah, jalankan: node scripts/semak-tokoh.mjs
-- Skrip itu akan beritahu jika senarai ini perlu dikemas kini.
create or replace function public.fakta_sah() returns text[]
language sql immutable set search_path = public as $$
  select array[
    'T-01.nama_penuh', 'T-01.lahir', 'T-01.wafat', 'T-01.kuniyah', 'T-01.guru',
    'T-01.murid', 'T-01.karya', 'T-01.usul', 'T-01.tersebar', 'T-01.tokoh_mazhab',
    'T-01.kesungguhan', 'T-01.keperibadian', 'T-02.nama_penuh', 'T-02.lahir', 'T-02.wafat',
    'T-02.kuniyah', 'T-02.karya', 'T-02.usul', 'T-02.tersebar', 'T-02.tokoh_mazhab',
    'T-02.kesungguhan', 'T-02.keperibadian', 'T-03.nama_penuh', 'T-03.lahir', 'T-03.wafat',
    'T-03.kuniyah', 'T-03.guru', 'T-03.karya', 'T-03.usul', 'T-03.tersebar',
    'T-03.tokoh_mazhab', 'T-03.kesungguhan', 'T-03.keperibadian', 'T-04.nama_penuh', 'T-04.lahir',
    'T-04.wafat', 'T-04.kuniyah', 'T-04.guru', 'T-04.murid', 'T-04.karya',
    'T-04.usul', 'T-04.tersebar', 'T-04.tokoh_mazhab', 'T-04.kesungguhan', 'T-04.keperibadian',
    'T-05.nama_penuh', 'T-05.lahir', 'T-05.wafat', 'T-05.jawatan', 'T-05.akhlak',
    'T-05.guru', 'T-05.sumbangan', 'T-06.nama_penuh', 'T-06.lahir', 'T-06.wafat',
    'T-06.jawatan', 'T-06.akhlak', 'T-06.guru', 'T-06.karya', 'T-06.organisasi',
    'T-06.murid', 'T-07.nama_penuh', 'T-07.lahir', 'T-07.wafat', 'T-07.gelaran',
    'T-07.pekerjaan', 'T-07.akhlak', 'T-07.pendidikan', 'T-07.karya', 'T-07.perundangan'
  ]::text[]
$$;

-- Tarikh hari ini waktu Malaysia
create or replace function public.hari_ini_my() returns date
language sql stable set search_path = public as
$$ select (now() at time zone 'Asia/Kuala_Lumpur')::date $$;

-- ---------- S-02: tanda kata laluan sudah ditukar ----------
create or replace function public.selesai_tukar_kata_laluan() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Tiada kebenaran.' using errcode = '42501'; end if;
  update public.profiles set wajib_tukar_kata_laluan = false where id = auth.uid() and aktif;
end $$;

-- ---------- S-14: tanda kebenaran penjaga ----------
create or replace function public.tanda_kebenaran(p_user uuid, p_status boolean) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_peranan public.peranan := public.peranan_saya();
  v_sasaran public.profiles%rowtype;
begin
  if p_user is null or p_status is null then raise exception 'Input tidak sah.' using errcode = '22023'; end if;
  select * into v_sasaran from public.profiles where id = p_user;
  if not found or v_sasaran.role <> 'pelajar' then
    raise exception 'Tiada kebenaran.' using errcode = '42501';
  end if;
  if not (v_peranan = 'admin' or (v_peranan = 'guru' and public.guru_pelajar(p_user))) then
    raise exception 'Tiada kebenaran.' using errcode = '42501';
  end if;

  update public.profiles
     set kebenaran_penjaga = p_status,
         kebenaran_tarikh  = case when p_status then public.hari_ini_my() else null end
   where id = p_user;

  insert into public.log_audit (actor_id, tindakan, sasaran)
  values (auth.uid(), case when p_status then 'tanda_kebenaran' else 'batal_kebenaran' end, v_sasaran.username);
end $$;

-- ---------- S-08: simpan sesi (BSD 7.1) ----------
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

-- ---------- Kuasa ----------
revoke execute on function public.fakta_sah(), public.hari_ini_my(),
  public.selesai_tukar_kata_laluan(), public.tanda_kebenaran(uuid, boolean),
  public.simpan_sesi(text, text, int, int, int, jsonb)
  from public, anon;
grant execute on function public.selesai_tukar_kata_laluan(), public.tanda_kebenaran(uuid, boolean),
  public.simpan_sesi(text, text, int, int, int, jsonb)
  to authenticated;

select 'Fasa 1 SQL siap: 3 RPC dipasang.' as status;
