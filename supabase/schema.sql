-- =====================================================================
-- Jejak Tokoh: skema database (BSD seksyen 3 dan 4)
-- Jalankan SEKALI dalam Supabase > SQL Editor (salin semua, tekan Run).
-- Selamat dijalankan semula: objek yang sudah wujud tidak dipadam
-- dan data sedia ada tidak disentuh.
-- RPC (simpan_sesi, tanda_kebenaran, dll.) ditambah dalam fasa kemudian.
-- =====================================================================

-- ---------- 1. Jenis peranan ----------
do $$
begin
  if not exists (select 1 from pg_type t join pg_namespace n on n.oid = t.typnamespace
                 where t.typname = 'peranan' and n.nspname = 'public') then
    create type public.peranan as enum ('admin','guru','pelajar');
  end if;
end $$;

-- ---------- 2. Table ----------
create table if not exists public.kelas (
  id uuid primary key default gen_random_uuid(),
  nama text not null check (char_length(nama) between 1 and 40),
  tingkatan smallint not null check (tingkatan in (4,5)),
  tahun smallint not null,
  guru_id uuid,
  created_at timestamptz not null default now(),
  unique (nama, tahun)
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9._-]{3,30}$'),
  nama_penuh text not null check (char_length(nama_penuh) between 1 and 100),
  nama_paparan text not null check (char_length(nama_paparan) between 1 and 20),
  role public.peranan not null,
  kelas_id uuid references public.kelas(id) on delete set null,
  kebenaran_penjaga boolean not null default false,
  kebenaran_tarikh date,
  wajib_tukar_kata_laluan boolean not null default true,
  aktif boolean not null default true,
  tarikh_tamat_retensi date,
  created_at timestamptz not null default now()
);

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'kelas_guru_fk') then
    alter table public.kelas add constraint kelas_guru_fk
      foreign key (guru_id) references public.profiles(id) on delete set null;
  end if;
end $$;

create table if not exists public.sesi_main (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  permainan text not null check (permainan in ('siapa_aku','padan_fakta','garis_masa','benar_salah','ulang_kaji')),
  skop text not null check (skop in ('t4','t5','semua')),
  jumlah_soalan smallint not null check (jumlah_soalan between 1 and 20),
  betul smallint not null check (betul >= 0),
  tempoh_saat int not null check (tempoh_saat between 0 and 3600),
  xp smallint not null check (xp >= 0),
  created_at timestamptz not null default now(),
  check (betul <= jumlah_soalan)
);
create index if not exists sesi_main_user_created_idx on public.sesi_main (user_id, created_at desc);

create table if not exists public.kemajuan_fakta (
  user_id uuid not null references public.profiles(id) on delete cascade,
  fakta_id text not null check (fakta_id ~ '^T-0[1-7]\.[a-z_]{3,20}$'),
  kotak smallint not null default 1 check (kotak between 1 and 5),
  due_date date not null default ((now() at time zone 'Asia/Kuala_Lumpur')::date),
  betul int not null default 0,
  salah int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, fakta_id)
);
create index if not exists kemajuan_fakta_user_due_idx on public.kemajuan_fakta (user_id, due_date);

create table if not exists public.statistik_pelajar (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  jumlah_xp int not null default 0,
  level smallint not null default 1,
  streak_semasa int not null default 0,
  streak_terpanjang int not null default 0,
  tarikh_main_akhir date,
  jumlah_sesi int not null default 0
);

create table if not exists public.lencana_pelajar (
  user_id uuid not null references public.profiles(id) on delete cascade,
  kod text not null check (kod in ('pertama','streak3','streak7','sempurna','empat_imam','tokoh_islam','rajin')),
  tarikh date not null default ((now() at time zone 'Asia/Kuala_Lumpur')::date),
  primary key (user_id, kod)
);

create table if not exists public.sesi_kumpulan (
  id uuid primary key default gen_random_uuid(),
  guru_id uuid not null references public.profiles(id) on delete cascade,
  kelas_id uuid references public.kelas(id) on delete set null,
  skop text not null check (skop in ('t4','t5','semua')),
  ringkasan jsonb not null check (octet_length(ringkasan::text) <= 4000),
  created_at timestamptz not null default now()
);

create table if not exists public.log_audit (
  id bigint generated always as identity primary key,
  actor_id uuid,
  tindakan text not null,
  sasaran text,
  created_at timestamptz not null default now()
);

-- ---------- 3. Fungsi bantu (security definer supaya tiada rekursi RLS) ----------
create or replace function public.peranan_saya() returns public.peranan
language sql stable security definer set search_path = public as
$$ select role from public.profiles where id = auth.uid() and aktif $$;

create or replace function public.kelas_saya() returns uuid
language sql stable security definer set search_path = public as
$$ select kelas_id from public.profiles where id = auth.uid() and aktif $$;

create or replace function public.guru_kelas(p_kelas uuid) returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.kelas k where k.id = p_kelas and k.guru_id = auth.uid()) $$;

create or replace function public.guru_pelajar(p_user uuid) returns boolean
language sql stable security definer set search_path = public as
$$ select exists (
     select 1 from public.profiles p join public.kelas k on k.id = p.kelas_id
     where p.id = p_user and k.guru_id = auth.uid()) $$;

-- ---------- 4. Kuasa asas ----------
-- Hasil akhir: anon tiada akses langsung. authenticated hanya SELECT
-- (ditapis RLS), kecuali tulis kelas (admin) dan padam sesi_kumpulan.
-- Semua tulis lain melalui RPC atau Edge Function.
revoke all on all tables    in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;

grant select on public.kelas, public.profiles, public.sesi_main, public.kemajuan_fakta,
  public.statistik_pelajar, public.lencana_pelajar, public.sesi_kumpulan, public.log_audit
  to authenticated;
grant insert, update, delete on public.kelas to authenticated;
grant delete on public.sesi_kumpulan to authenticated;

grant execute on function public.peranan_saya(), public.kelas_saya(),
  public.guru_kelas(uuid), public.guru_pelajar(uuid) to authenticated;

-- service_role (Edge Functions sahaja, kunci tidak pernah di browser):
-- sesetengah projek Supabase tidak memberi akses ini secara automatik.
grant usage on schema public to service_role;
grant all on all tables    in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
alter default privileges in schema public grant all on tables    to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;

-- Supabase secara lalai memberi akses kepada anon/authenticated bagi
-- table dan function BAHARU. Matikan supaya objek baharu (RPC fasa
-- seterusnya) tertutup sehingga diberi grant secara jelas.
alter default privileges in schema public revoke all on tables    from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
alter default privileges revoke execute on functions from public;

-- ---------- 5. Row Level Security ----------
-- profiles
alter table public.profiles enable row level security;
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated using (
  id = auth.uid()
  or public.peranan_saya() = 'admin'
  or (public.peranan_saya() = 'guru' and public.guru_kelas(kelas_id))
);
-- tiada policy insert/update/delete: hanya Edge Function (service_role) dan RPC

-- kelas
alter table public.kelas enable row level security;
drop policy if exists kelas_select on public.kelas;
create policy kelas_select on public.kelas for select to authenticated using (
  public.peranan_saya() = 'admin' or guru_id = auth.uid() or id = public.kelas_saya()
);
drop policy if exists kelas_admin_write on public.kelas;
create policy kelas_admin_write on public.kelas for all to authenticated
  using (public.peranan_saya() = 'admin') with check (public.peranan_saya() = 'admin');

-- sesi_main, kemajuan_fakta, statistik_pelajar, lencana_pelajar: baca sahaja
do $$
declare t text;
begin
  foreach t in array array['sesi_main','kemajuan_fakta','statistik_pelajar','lencana_pelajar'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', t || '_select', t);
    execute format($p$create policy %I on public.%I for select to authenticated
      using (user_id = auth.uid() or public.peranan_saya() = 'admin' or public.guru_pelajar(user_id))$p$,
      t || '_select', t);
  end loop;
end $$;

-- sesi_kumpulan
alter table public.sesi_kumpulan enable row level security;
drop policy if exists sk_select on public.sesi_kumpulan;
create policy sk_select on public.sesi_kumpulan for select to authenticated
  using (guru_id = auth.uid() or public.peranan_saya() = 'admin');
drop policy if exists sk_delete on public.sesi_kumpulan;
create policy sk_delete on public.sesi_kumpulan for delete to authenticated
  using (guru_id = auth.uid() or public.peranan_saya() = 'admin');

-- log_audit
alter table public.log_audit enable row level security;
drop policy if exists audit_select on public.log_audit;
create policy audit_select on public.log_audit for select to authenticated
  using (public.peranan_saya() = 'admin');

-- ---------- 6. Semakan akhir (hasil dipaparkan di bawah SQL Editor) ----------
select c.relname as table_name,
       c.relrowsecurity as rls_aktif,
       has_table_privilege('anon', c.oid, 'select') as anon_boleh_baca
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r'
order by 1;
