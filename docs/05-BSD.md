# BSD: Jejak Tokoh

## 1. Overview

Database: Supabase Postgres dengan RLS di setiap table. Dipilih berbanding Google Sheets kerana projek ini ada 300 akaun pelajar bawah umur, log masuk serentak di kelas, query laporan, dan perlu RLS sebenar serta hash kata laluan yang kukuh. Kandungan tokoh bukan dalam database. Ia fail statik `data/tokoh.json` (Lampiran A).

Nama table dan RPC di bawah dirujuk dalam AFD (S-xx) dan IPD (task).

## 2. Data Model

```mermaid
erDiagram
  kelas ||--o{ profiles : "ada pelajar"
  profiles ||--o| statistik_pelajar : "satu rekod"
  profiles ||--o{ sesi_main : "main"
  profiles ||--o{ kemajuan_fakta : "ingat"
  profiles ||--o{ lencana_pelajar : "dapat"
  profiles ||--o{ sesi_kumpulan : "guru jalankan"
  kelas ||--o{ sesi_kumpulan : "untuk kelas"
  profiles ||--o{ log_audit : "pelaku"
  profiles ||--o{ kekeliruan : "keliru"
  profiles ||--o{ ujian_keputusan : "jawab ujian"
  kelas ||--o{ ujian_kelas : "ujian dibuka"
  profiles ||--o{ teroka_kemajuan : "teroka"
```

Hubungan: `kelas.guru_id` rujuk `profiles.id` (guru kelas). `profiles.id` sama dengan `auth.users.id`.

## 3. Jadual

### `kelas` (Feature: F-02, F-12)
| Field | Jenis | Wajib | Unik | Default | Penerangan / Validasi |
|-------|-------|-------|------|---------|-----------------------|
| id | uuid | ya | ya | gen_random_uuid() | Primary key |
| nama | text | ya | (nama, tahun) | - | Contoh "4 Amanah". 1 hingga 40 aksara |
| tingkatan | smallint | ya | tidak | - | 4 atau 5 |
| tahun | smallint | ya | tidak | - | Tahun sesi, contoh 2027 |
| guru_id | uuid (rujuk profiles.id) | tidak | tidak | null | Guru bertanggungjawab |
| created_at | timestamptz | ya | tidak | now() | - |

### `profiles` (Feature: F-01, F-02, F-13)
| Field | Jenis | Wajib | Unik | Default | Penerangan / Validasi |
|-------|-------|-------|------|---------|-----------------------|
| id | uuid (rujuk auth.users.id) | ya | ya | - | Primary key, `on delete cascade` |
| username | text | ya | ya | - | Huruf kecil, `^[a-z0-9._-]{3,30}$` |
| nama_penuh | text | ya | tidak | - | 1 hingga 100 aksara. Hanya dilihat diri sendiri, guru kelas, admin |
| nama_paparan | text | ya | tidak | - | 1 hingga 20 aksara. Digunakan di papan markah. Lalai ialah nama pertama |
| role | enum peranan | ya | tidak | - | `admin`, `guru`, `pelajar` |
| kelas_id | uuid (rujuk kelas.id) | tidak | tidak | null | Wajib untuk pelajar |
| kebenaran_penjaga | boolean | ya | tidak | false | Ditanda guru selepas borang diterima |
| kebenaran_tarikh | date | tidak | tidak | null | Tarikh ditanda |
| wajib_tukar_kata_laluan | boolean | ya | tidak | true | Dimatikan oleh RPC `selesai_tukar_kata_laluan` |
| aktif | boolean | ya | tidak | true | false = akaun digantung |
| tarikh_tamat_retensi | date | tidak | tidak | null | Tarikh data patut dipadam |
| created_at | timestamptz | ya | tidak | now() | - |

### `sesi_main` (Feature: F-04, F-05, F-06, F-07, F-08, F-09, F-12)
| Field | Jenis | Wajib | Unik | Default | Penerangan / Validasi |
|-------|-------|-------|------|---------|-----------------------|
| id | uuid | ya | ya | gen_random_uuid() | Primary key |
| user_id | uuid (rujuk profiles.id) | ya | tidak | - | Pelajar |
| permainan | text | ya | tidak | - | `siapa_aku`, `padan_fakta`, `garis_masa`, `benar_salah`, `ulang_kaji` |
| skop | text | ya | tidak | - | `t4`, `t5`, `semua` |
| jumlah_soalan | smallint | ya | tidak | - | 1 hingga 20 |
| betul | smallint | ya | tidak | - | 0 hingga jumlah_soalan |
| tempoh_saat | int | ya | tidak | - | 0 hingga 3600 |
| xp | smallint | ya | tidak | - | Dikira server |
| created_at | timestamptz | ya | tidak | now() | - |

Index: `(user_id, created_at desc)`.

### `kemajuan_fakta` (Feature: F-08, F-12)
| Field | Jenis | Wajib | Unik | Default | Penerangan / Validasi |
|-------|-------|-------|------|---------|-----------------------|
| user_id | uuid (rujuk profiles.id) | ya | PK gabungan | - | - |
| fakta_id | text | ya | PK gabungan | - | Format `T-0N.kategori`, regex `^T-0[1-7]\.[a-z_]{3,20}$`. Contoh `T-04.karya` |
| kotak | smallint | ya | tidak | 1 | 1 hingga 5 (Leitner) |
| due_date | date | ya | tidak | hari ini | Tarikh ulang kaji seterusnya (waktu Malaysia) |
| betul | int | ya | tidak | 0 | Jumlah betul |
| salah | int | ya | tidak | 0 | Jumlah salah |
| updated_at | timestamptz | ya | tidak | now() | - |

Index: `(user_id, due_date)`.

### `statistik_pelajar` (Feature: F-09, F-11)
| Field | Jenis | Wajib | Unik | Default | Penerangan / Validasi |
|-------|-------|-------|------|---------|-----------------------|
| user_id | uuid (rujuk profiles.id) | ya | ya | - | Primary key |
| jumlah_xp | int | ya | tidak | 0 | - |
| level | smallint | ya | tidak | 1 | `1 + floor(jumlah_xp / 200)` |
| streak_semasa | int | ya | tidak | 0 | Hari berturut-turut |
| streak_terpanjang | int | ya | tidak | 0 | - |
| tarikh_main_akhir | date | tidak | tidak | null | Waktu Malaysia |
| jumlah_sesi | int | ya | tidak | 0 | - |

### `lencana_pelajar` (Feature: F-09)
| Field | Jenis | Wajib | Unik | Default | Penerangan / Validasi |
|-------|-------|-------|------|---------|-----------------------|
| user_id | uuid (rujuk profiles.id) | ya | PK gabungan | - | - |
| kod | text | ya | PK gabungan | - | `pertama`, `streak3`, `streak7`, `sempurna`, `empat_imam`, `tokoh_islam`, `rajin` |
| tarikh | date | ya | tidak | hari ini | - |

### `sesi_kumpulan` (Feature: F-10)
| Field | Jenis | Wajib | Unik | Default | Penerangan / Validasi |
|-------|-------|-------|------|---------|-----------------------|
| id | uuid | ya | ya | gen_random_uuid() | Primary key |
| guru_id | uuid (rujuk profiles.id) | ya | tidak | - | - |
| kelas_id | uuid (rujuk kelas.id) | tidak | tidak | null | Pilihan |
| skop | text | ya | tidak | - | `t4`, `t5`, `semua` |
| ringkasan | jsonb | ya | tidak | - | `{"pasukan":[{"nama":"Kumpulan A","markah":700}]}`. Maksimum 4000 aksara, 2 hingga 6 pasukan, markah 0 hingga 10000 |
| created_at | timestamptz | ya | tidak | now() | - |

### `log_audit` (Feature: F-02, F-13)
| Field | Jenis | Wajib | Unik | Default | Penerangan / Validasi |
|-------|-------|-------|------|---------|-----------------------|
| id | bigint identity | ya | ya | auto | - |
| actor_id | uuid | tidak | tidak | - | Pelaku (admin atau guru) |
| tindakan | text | ya | tidak | - | `import`, `reset_kata_laluan`, `padam_akaun`, `tanda_kebenaran`, dan lain-lain |
| sasaran | text | tidak | tidak | - | username atau kelas terjejas. Jangan simpan kata laluan |
| created_at | timestamptz | ya | tidak | now() | - |

### `kekeliruan` (Feature: F-14) [baharu 24/12/2026]
| Field | Jenis | Wajib | Unik | Default | Penerangan / Validasi |
|-------|-------|-------|------|---------|-----------------------|
| user_id | uuid (rujuk profiles.id, on delete cascade) | ya | PK gabungan | - | - |
| fakta_id | text | ya | PK gabungan | - | Regex sama dengan `kemajuan_fakta`, dalam `fakta_sah()` |
| tokoh_dipilih | text | ya | PK gabungan | - | `^T-0[1-7]$`, mesti berbeza daripada tokoh dalam `fakta_id` |
| kiraan | int | ya | tidak | 1 | Ditambah setiap kali kekeliruan yang sama berulang |
| updated_at | timestamptz | ya | tidak | now() | - |

Agregat, bukan satu baris setiap jawapan, supaya saiz kecil untuk free tier.

### `ujian_kelas` (Feature: F-15) [baharu]
| Field | Jenis | Wajib | Unik | Default | Penerangan / Validasi |
|-------|-------|-------|------|---------|-----------------------|
| kelas_id | uuid (rujuk kelas.id, on delete cascade) | ya | PK gabungan | - | - |
| jenis | text | ya | PK gabungan | - | `pra`, `pasca` |
| dibuka | boolean | ya | tidak | false | Ujian sedang dibuka untuk dijawab |
| dibuka_pada | timestamptz | tidak | tidak | null | Kali pertama dibuka |
| ditutup_pada | timestamptz | tidak | tidak | null | - |
| dikemas_oleh | uuid (rujuk profiles.id) | tidak | tidak | - | Guru atau admin |

### `ujian_kunci` (Feature: F-15) [baharu]
| Field | Jenis | Wajib | Unik | Default | Penerangan / Validasi |
|-------|-------|-------|------|---------|-----------------------|
| item_id | text | ya | PK | - | Contoh `U4-01`, `U5-15` |
| set_ujian | text | ya | tidak | - | `t4`, `t5` |
| fakta_id | text | ya | tidak | - | Fakta yang diuji (untuk analisis setiap soalan) |
| jawapan | smallint | ya | tidak | - | Indeks pilihan betul (0 hingga 3) mengikut susunan asal dalam `data/ujian.json` |

Tiada akses langsung untuk sesiapa kecuali RPC (`security definer`). Isi daripada `supabase/ujian-kunci.sql` yang dijana bersama `data/ujian.json`.

Nota kejujuran: kandungan fakta memang awam (repo dan `tokoh.json`), jadi kunci ini bukan rahsia sebenar. Integriti ujian bergantung kepada ujian dijalankan dalam kelas di bawah pengawasan guru, bukan kepada kerahsiaan kunci.

### `ujian_keputusan` (Feature: F-15) [baharu]
| Field | Jenis | Wajib | Unik | Default | Penerangan / Validasi |
|-------|-------|-------|------|---------|-----------------------|
| user_id | uuid (rujuk profiles.id, on delete cascade) | ya | PK gabungan | - | - |
| jenis | text | ya | PK gabungan | - | `pra`, `pasca`. Satu percubaan sahaja |
| set_ujian | text | ya | tidak | - | `t4`, `t5` (ikut `kelas.tingkatan`) |
| skor | smallint | ya | tidak | - | Dikira server |
| jumlah | smallint | ya | tidak | - | Bilangan soalan dalam set |
| jawapan | jsonb | ya | tidak | - | `[{"item_id":"U4-01","pilihan":2,"betul":false}]`. `betul` diisi server |
| tempoh_saat | int | ya | tidak | - | 1 hingga 7200 |
| created_at | timestamptz | ya | tidak | now() | - |

### `teroka_kemajuan` (Feature: F-16) [baharu]
| Field | Jenis | Wajib | Unik | Default | Penerangan / Validasi |
|-------|-------|-------|------|---------|-----------------------|
| user_id | uuid (rujuk profiles.id, on delete cascade) | ya | PK gabungan | - | - |
| tokoh_id | text | ya | PK gabungan | - | `^T-0[1-7]$` |
| peringkat_siap | smallint | ya | tidak | 0 | 0 hingga 5 |
| selesai_pada | timestamptz | tidak | tidak | null | Diisi apabila semua peringkat tokoh itu siap |
| updated_at | timestamptz | ya | tidak | now() | - |

Semua table baharu: RLS aktif, `grant select` kepada `authenticated` mengikut policy (kecuali `ujian_kunci`), `grant all` kepada `service_role` secara jelas (projek ini tidak memberinya secara automatik), tulis melalui RPC sahaja. SQL dalam `supabase/fasa2b.sql` (akan dibina).

### `watak` (Feature: F-19) [baharu v1.2]
| Field | Jenis | Wajib | Unik | Default | Penerangan / Validasi |
|-------|-------|-------|------|---------|-----------------------|
| user_id | uuid (rujuk profiles.id, on delete cascade) | ya | PK | - | - |
| nama_samaran | text | ya | tidak | - | 3 hingga 16 aksara, huruf, nombor, ruang. Disaring senarai perkataan larangan. Ditapis guru (boleh reset) |
| kelas_watak | text | ya | tidak | 'penuntut' | Dari senarai tetap |
| rupa | jsonb | ya | tidak | '{}' | `{"gaya":"a","warna_pakaian":"#1E3A5F","aksesori":["tongkat"]}`. Setiap kunci dan nilai disahkan RPC dari senarai tetap |
| updated_at | timestamptz | ya | tidak | now() | - |

### `kedudukan_dunia` (Feature: F-20) [baharu v1.2]
| Field | Jenis | Wajib | Unik | Default | Penerangan / Validasi |
|-------|-------|-------|------|---------|-----------------------|
| user_id | uuid (rujuk profiles.id, on delete cascade) | ya | PK | - | - |
| kawasan | text | ya | tidak | 'kota' | ID kawasan dari senarai tetap |
| x, z | real | ya | tidak | 0 | Dihadkan kepada sempadan dunia |
| emote | text | tidak | tidak | null | ID emote dari senarai tetap |
| emote_pada | timestamptz | tidak | tidak | null | Had 1 setiap 5 saat |
| updated_at | timestamptz | ya | tidak | now() | Had simpan 1 setiap 20 saat (disemak RPC) |

### SQL skema (ringkas, untuk dijalankan dalam SQL Editor)

```sql
create type public.peranan as enum ('admin','guru','pelajar');

create table public.kelas (
  id uuid primary key default gen_random_uuid(),
  nama text not null check (char_length(nama) between 1 and 40),
  tingkatan smallint not null check (tingkatan in (4,5)),
  tahun smallint not null,
  guru_id uuid,
  created_at timestamptz not null default now(),
  unique (nama, tahun)
);

create table public.profiles (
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
alter table public.kelas add constraint kelas_guru_fk
  foreign key (guru_id) references public.profiles(id) on delete set null;

create table public.sesi_main (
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
create index on public.sesi_main (user_id, created_at desc);

create table public.kemajuan_fakta (
  user_id uuid not null references public.profiles(id) on delete cascade,
  fakta_id text not null check (fakta_id ~ '^T-0[1-7]\.[a-z_]{3,20}$'),
  kotak smallint not null default 1 check (kotak between 1 and 5),
  due_date date not null default ((now() at time zone 'Asia/Kuala_Lumpur')::date),
  betul int not null default 0,
  salah int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, fakta_id)
);
create index on public.kemajuan_fakta (user_id, due_date);

create table public.statistik_pelajar (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  jumlah_xp int not null default 0,
  level smallint not null default 1,
  streak_semasa int not null default 0,
  streak_terpanjang int not null default 0,
  tarikh_main_akhir date,
  jumlah_sesi int not null default 0
);

create table public.lencana_pelajar (
  user_id uuid not null references public.profiles(id) on delete cascade,
  kod text not null check (kod in ('pertama','streak3','streak7','sempurna','empat_imam','tokoh_islam','rajin')),
  tarikh date not null default ((now() at time zone 'Asia/Kuala_Lumpur')::date),
  primary key (user_id, kod)
);

create table public.sesi_kumpulan (
  id uuid primary key default gen_random_uuid(),
  guru_id uuid not null references public.profiles(id) on delete cascade,
  kelas_id uuid references public.kelas(id) on delete set null,
  skop text not null check (skop in ('t4','t5','semua')),
  ringkasan jsonb not null check (octet_length(ringkasan::text) <= 4000),
  created_at timestamptz not null default now()
);

create table public.log_audit (
  id bigint generated always as identity primary key,
  actor_id uuid,
  tindakan text not null,
  sasaran text,
  created_at timestamptz not null default now()
);
```

## 4. Access Control

| Table | R-01 Admin | R-02 Guru | R-03 Pelajar |
|-------|-----------|-----------|--------------|
| profiles | R semua. Tulis melalui Edge Function | R pelajar kelas sendiri dan diri sendiri | R diri sendiri |
| kelas | CRUD | R kelas sendiri | R kelas sendiri |
| sesi_main | R semua | R pelajar kelas sendiri | R rekod sendiri. Tulis melalui RPC `simpan_sesi` sahaja |
| kemajuan_fakta | R semua | R pelajar kelas sendiri | R rekod sendiri. Tulis melalui RPC |
| statistik_pelajar | R semua | R pelajar kelas sendiri | R rekod sendiri |
| lencana_pelajar | R semua | R pelajar kelas sendiri | R rekod sendiri |
| sesi_kumpulan | R, D semua | R, D rekod sendiri. Tulis melalui RPC `simpan_sesi_kumpulan` | tiada akses |
| log_audit | R | tiada akses | tiada akses |
| kekeliruan | R semua | R pelajar kelas sendiri | R rekod sendiri. Tulis melalui `simpan_sesi` |
| ujian_kelas | R semua. Tulis melalui RPC `buka_ujian` | R kelas sendiri. Tulis melalui RPC `buka_ujian` | R kelas sendiri |
| ujian_kunci | tiada akses langsung (RPC sahaja) | tiada akses langsung | tiada akses langsung |
| ujian_keputusan | R semua | R pelajar kelas sendiri | R rekod sendiri. Tulis melalui RPC `jawab_ujian` |
| watak | R semua. Reset nama samaran melalui RPC | R pelajar kelas sendiri. Reset nama samaran | R sendiri; rakan sekelas hanya melalui `rakan_dunia()`. Tulis melalui RPC |
| kedudukan_dunia | R semua | R kelas sendiri | Sendiri sahaja melalui RPC; rakan melalui `rakan_dunia()` |
| teroka_kemajuan | R semua | R pelajar kelas sendiri | R rekod sendiri. Tulis melalui RPC `simpan_teroka` |

### RLS dan kebenaran (SQL)

```sql
-- Fungsi bantu (security definer supaya tiada rekursi RLS)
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

-- Kuasa asas: tiada akses anon, tiada tulis terus oleh authenticated
revoke all on all tables in schema public from anon;
revoke insert, update, delete on all tables in schema public from authenticated;
revoke execute on all functions in schema public from public, anon;
grant execute on function public.peranan_saya(), public.kelas_saya(),
  public.guru_kelas(uuid), public.guru_pelajar(uuid) to authenticated;
-- Selepas setiap RPC baharu dicipta: revoke execute ... from public, anon; grant execute ... to authenticated;

-- profiles
alter table public.profiles enable row level security;
create policy profiles_select on public.profiles for select to authenticated using (
  id = auth.uid()
  or public.peranan_saya() = 'admin'
  or (public.peranan_saya() = 'guru' and public.guru_kelas(kelas_id))
);
-- tiada policy insert/update/delete: hanya Edge Function (service_role) dan RPC

-- kelas
alter table public.kelas enable row level security;
grant insert, update, delete on public.kelas to authenticated;
create policy kelas_select on public.kelas for select to authenticated using (
  public.peranan_saya() = 'admin' or guru_id = auth.uid() or id = public.kelas_saya()
);
create policy kelas_admin_write on public.kelas for all to authenticated
  using (public.peranan_saya() = 'admin') with check (public.peranan_saya() = 'admin');

-- sesi_main, kemajuan_fakta, statistik_pelajar, lencana_pelajar: baca sahaja
do $$
declare t text;
begin
  foreach t in array array['sesi_main','kemajuan_fakta','statistik_pelajar','lencana_pelajar'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format($p$create policy %I on public.%I for select to authenticated
      using (user_id = auth.uid() or public.peranan_saya() = 'admin' or public.guru_pelajar(user_id))$p$,
      t || '_select', t);
  end loop;
end $$;

-- sesi_kumpulan
alter table public.sesi_kumpulan enable row level security;
grant delete on public.sesi_kumpulan to authenticated;
create policy sk_select on public.sesi_kumpulan for select to authenticated
  using (guru_id = auth.uid() or public.peranan_saya() = 'admin');
create policy sk_delete on public.sesi_kumpulan for delete to authenticated
  using (guru_id = auth.uid() or public.peranan_saya() = 'admin');

-- log_audit
alter table public.log_audit enable row level security;
create policy audit_select on public.log_audit for select to authenticated
  using (public.peranan_saya() = 'admin');
```

Pernyataan di atas perlu diuji pada Fasa 0 (dijalankan dan diuji dengan dua akaun, lihat IPD seksyen 6). Jika Supabase memberi privilege lalai berbeza, sesuaikan `revoke` supaya hasil akhir sama: anon tiada akses, authenticated hanya boleh SELECT mengikut policy dan tulis melalui RPC.

### RPC (semua `security definer`, `set search_path = public`, semakan `auth.uid()` di dalam)

| RPC | Role | Fungsi |
|-----|------|--------|
| `simpan_sesi(p_permainan, p_skop, p_jumlah, p_betul, p_tempoh, p_keputusan jsonb)` | R-03 | Simpan sesi, kira XP, kemas kini kemajuan, statistik, streak, lencana. Lihat seksyen 7. |
| `selesai_tukar_kata_laluan()` | semua | Tetapkan `wajib_tukar_kata_laluan = false` untuk diri sendiri (dipanggil selepas `auth.updateUser` berjaya) |
| `tanda_kebenaran(p_user uuid, p_status boolean)` | R-01, R-02 (kelas sendiri) | Kemas kini `kebenaran_penjaga` dan `kebenaran_tarikh`, tulis `log_audit` |
| `papan_markah(p_kelas uuid default null)` | R-03, R-02, R-01 | Pelajar: kelas sendiri sahaja (parameter diabaikan). Guru: kelas sendiri. Admin: mana-mana. Pulang 20 teratas: `nama_paparan`, `jumlah_xp`, `level`, `kedudukan`, `adalah_saya`. Hanya pelajar aktif dan berkebenaran. |
| `laporan_kelas(p_kelas uuid)` | R-02 (kelas sendiri), R-01 | Per pelajar: username, nama_penuh, jumlah_sesi, jumlah_xp, purata % betul, tarikh sesi terakhir |
| `laporan_fakta_lemah(p_kelas uuid)` | R-02 (kelas sendiri), R-01 | Agregat `kemajuan_fakta` mengikut `fakta_id`: jumlah betul, salah, % betul. Disusun dari paling lemah. Minimum 10 percubaan untuk dipaparkan. |
| `simpan_sesi_kumpulan(p_kelas uuid, p_skop text, p_ringkasan jsonb)` | R-02, R-01 | Sahkan role dan kelas, sahkan struktur ringkasan, simpan |
| `simpan_sesi(...)` (dikemas kini, F-14) | R-03 | Setiap objek `p_keputusan` boleh ada medan pilihan `"pilihan": "T-03"` jika `betul = false`. Jika ada dan sah (regex, bukan tokoh fakta itu), upsert `kekeliruan` (kiraan + 1). Medan tiada atau tidak sah: diabaikan, sesi tetap disimpan. |
| `status_ujian()` | R-03 | Pulang `[{jenis, dibuka, sudah_jawab}]` bagi kelas pelajar |
| `jawab_ujian(p_jenis text, p_jawapan jsonb, p_tempoh int)` | R-03 | Sahkan pelajar aktif, berkebenaran, ujian kelasnya dibuka, belum pernah jawab jenis itu. Set ditentukan oleh `kelas.tingkatan`. Sahkan setiap `item_id` milik set itu, setiap item dijawab sekali, `pilihan` 0 hingga 3 atau null (tidak dijawab). Kira skor dengan `ujian_kunci`, simpan, pulang `{skor, jumlah}` sahaja |
| `buka_ujian(p_kelas uuid, p_jenis text, p_buka boolean)` | R-02 (kelas sendiri), R-01 | Buka atau tutup ujian, tulis `log_audit` |
| `simpan_teroka(p_tokoh text, p_peringkat int)` | R-03 | Berkebenaran sahaja. `peringkat_siap = greatest(sedia ada, p_peringkat)`, `selesai_pada` jika peringkat terakhir |
| `simpan_watak(p_nama text, p_rupa jsonb)` | R-03 | Sahkan setiap nilai dari senarai tetap, aksesori berkunci disemak dengan XP dan lencana, nama samaran disaring |
| `tukar_kelas(p_kelas text)` | R-03 | Sahkan syarat (level atau Perjalanan Tokoh selesai) |
| `simpan_kedudukan(p_kawasan text, p_x real, p_z real, p_emote text)` | R-03 | Had kadar, had sempadan, emote dari senarai tetap |
| `rakan_dunia()` | R-03 | Pulang watak dan kedudukan rakan sekelas aktif 7 hari (maks 40): nama samaran, kelas, rupa, kawasan, x, z, emote terkini. Tiada username atau nama penuh |
| `laporan_kekeliruan(p_kelas uuid)` | R-02 (kelas sendiri), R-01 | Agregat `kekeliruan`: (tokoh betul, tokoh dipilih, kategori, jumlah kiraan, bilangan pelajar). Pasangan dengan kurang daripada 3 pelajar disembunyikan dalam jadual teratas |
| `laporan_ujian(p_kelas uuid default null)` | R-02 (kelas sendiri), R-01 (null = semua kelas) | Per pelajar (ID rawak tanpa nama untuk eksport): skor pra, skor pasca, beza. Ringkasan: n, purata, sisihan piawai, % meningkat. Per soalan: % betul pra dan pasca |

### Edge Functions (Deno, guna `service_role` daripada env function)

Semua function: sahkan JWT pemanggil, baca role daripada `profiles` (bukan JWT metadata), tolak jika tiada kebenaran, validasi input, tulis `log_audit`, pulang mesej generik jika gagal.

| Function | Role | Fungsi |
|----------|------|--------|
| `admin-import-pengguna` | R-01 (guru dan pelajar), R-02 (pelajar kelas sendiri sahaja) | Terima baris `{username, nama_penuh, kelas}` (maksimum 50 baris setiap panggilan). Sahkan format dan pendua, cipta `auth.users` (email dalaman `username@pelajar.jejaktokoh.invalid`), kata laluan sementara rawak, insert `profiles` dan `statistik_pelajar`. Idempotent: username sedia ada dilapor, bukan dicipta semula. Pulang senarai `username` dan kata laluan sementara (sekali sahaja). |
| `admin-reset-kata-laluan` | R-01, R-02 (pelajar kelas sendiri) | Jana kata laluan sementara baharu, set `wajib_tukar_kata_laluan = true`, pulang sekali sahaja |
| `admin-padam-akaun` | R-01, R-02 (pelajar kelas sendiri) | Padam `auth.users` (cascade padam data berkaitan). Sokong padam satu pelajar atau semua pelajar satu kelas (admin sahaja untuk satu kelas penuh). |

## 5. Storan Fail

Tiada storan fail untuk pengguna. Aset statik dalam repo: `data/tokoh.json`, `assets/icons/*.svg`. Bukan data peribadi.

## 6. Setup Awal (pengganti `setupSystem()`)

Dibuat sekali oleh pemilik projek dengan bantuan AI coding tool (rujuk IPD Fasa 0):

1. Cipta projek Supabase. Region: Singapura (terdekat). Simpan kata laluan database di tempat selamat.
2. Authentication > Settings: matikan "Allow new users to sign up", matikan "Confirm email", set JWT expiry 3600, minimum password length 8, semak had Rate Limits.
3. SQL Editor: jalankan `schema.sql` (seksyen 3 dan 4).
4. Cipta akaun admin pertama: Authentication > Add user dengan email `admin.<nama>@pelajar.jejaktokoh.invalid` dan kata laluan kuat, auto-confirm. Jalankan SQL sekali untuk insert baris `profiles` (role `admin`, `wajib_tukar_kata_laluan = false`, `kebenaran_penjaga = false` tidak berkaitan untuk admin) dan `statistik_pelajar`.
5. Deploy Edge Functions `admin-*`.
6. Salin `SUPABASE_URL` dan `anon` key ke `config.js`.
7. Seed: tiada data pelajar sebenar dalam repo atau SQL. Kelas dan guru dicipta melalui S-18.

Skrip adalah idempotent dalam erti kata ia boleh dijalankan semula pada projek kosong tanpa memadam data sedia ada (guna `if not exists` bagi objek yang menyokongnya).

## 7. Peraturan Business

### 7.1 `simpan_sesi` (langkah dalam function)

1. Sahkan pemanggil: `auth.uid()` ialah `profiles` dengan `role = 'pelajar'`, `aktif`, dan `kebenaran_penjaga = true`. Jika tidak, tolak.
2. Sahkan input: `p_permainan` dan `p_skop` dalam senarai dibenarkan, `p_jumlah` 1 hingga 20, `p_betul` 0 hingga `p_jumlah`, `p_tempoh` sekurang-kurangnya `p_jumlah * 2` saat dan paling banyak 3600. Jika sesi terlalu pantas, tolak.
3. Sahkan `p_keputusan`: tatasusunan sehingga 20 objek `{"fakta_id": "T-04.karya", "betul": true}`. `fakta_id` sepadan regex. Selain itu tolak.
4. Kira XP: `betul * 10 + 20 (bonus selesai) + (betul = jumlah ? 30 : 0)`. Hadkan jumlah XP hari ini (waktu `Asia/Kuala_Lumpur`) kepada 600. XP yang melebihi had dipotong, bukan ditolak.
5. Insert `sesi_main`.
6. Untuk setiap `fakta_id` dalam `p_keputusan`, upsert `kemajuan_fakta` (Leitner, 7.2).
7. Kemas kini `statistik_pelajar`: `jumlah_xp += xp`, `level = 1 + floor(jumlah_xp / 200)`, `jumlah_sesi += 1`, streak (7.3).
8. Beri lencana (7.4) yang belum dimiliki.
9. Pulang `{xp_diperoleh, jumlah_xp, level, streak_semasa, lencana_baharu: [kod...]}`.

### 7.2 Leitner (Ulang Kaji Pintar)

| Kotak | Ulang selepas |
|-------|---------------|
| 1 | hari yang sama (due hari ini) |
| 2 | 1 hari |
| 3 | 3 hari |
| 4 | 7 hari |
| 5 | 14 hari |

Betul: `kotak = min(kotak + 1, 5)` dan `due_date = hari ini + selang kotak baharu`. Salah: `kotak = 1` dan `due_date = hari ini`. Tambah kiraan `betul` atau `salah`. Rekod baharu bermula pada kotak 1.

Pelajar memilih soalan Ulang Kaji daripada baris `kemajuan_fakta` dengan `due_date <= hari ini` (baca langsung melalui RLS), disusun mengikut kotak paling rendah. Jika kurang daripada 10, tambah fakta yang belum pernah dicuba.

### 7.3 Streak

Jika `tarikh_main_akhir` = semalam, `streak_semasa += 1`. Jika = hari ini, tiada perubahan. Selain itu `streak_semasa = 1`. `streak_terpanjang = max(...)`. Tarikh menggunakan waktu Malaysia.

### 7.4 Lencana

| Kod | Syarat |
|-----|--------|
| `pertama` | Sesi pertama selesai |
| `streak3` | Streak mencapai 3 |
| `streak7` | Streak mencapai 7 |
| `sempurna` | Sesi 100% betul dengan jumlah soalan sekurang-kurangnya 5 |
| `empat_imam` | Sesi skop `t4` dengan jumlah sekurang-kurangnya 5 dan betul sekurang-kurangnya 80% |
| `tokoh_islam` | Sesi skop `t5` dengan jumlah sekurang-kurangnya 5 dan betul sekurang-kurangnya 80% |
| `rajin` | 10 sesi terkumpul |

### 7.5 Peraturan lain

- `nama_paparan` lalai ialah nama pertama daripada `nama_penuh` (dipotong 20 aksara). Guru boleh ubah (tiada pelajar menaip nama bebas).
- Pelajar tidak boleh ubah `username`, `kelas_id`, `role` atau status kebenaran.
- Padam akaun guru: `kelas.guru_id` menjadi null. Admin perlu menugaskan guru lain.

### 7.6 Peta Kekeliruan (F-14)

- Rekod hanya untuk jawapan salah dalam sesi individu yang disimpan melalui `simpan_sesi`.
- Laporan kelas menggabungkan rekod pelajar kelas itu. Paparan individu tidak disediakan dalam laporan kekeliruan (fokus kepada corak kelas).

### 7.7 Ujian Pra dan Pasca (F-15)

- Pelajar perlu `kebenaran_penjaga = true`.
- Semasa ujian sesuatu jenis dibuka bagi kelasnya dan pelajar belum menjawab, frontend menyekat Teroka dan Main (UX). Server tidak menyekat `simpan_sesi` kerana sekatan ini untuk integriti kajian, bukan keselamatan.
- Skor tidak menyumbang XP.
- Pelajar yang menjawab hanya satu daripada pra atau pasca dikecualikan daripada perbandingan, tetapi dikira dalam laporan kehadiran.
- Eksport untuk pertandingan: tiada username dan nama, hanya ID rawak setiap eksport, kelas, skor pra, skor pasca.

### 7.8 Mod Teroka (F-16)

- `simpan_teroka` hanya merekod peringkat siap. Tiada markah, tiada XP.
- Bintang 2 dan 3 dikira di browser daripada `kemajuan_fakta` sendiri (BSD 7.2) dan tidak disimpan.

## 8. Migrasi Data Sedia Ada

Tiada data lama. Data permulaan ialah senarai pelajar dalam CSV:

```
username,nama_penuh,kelas
```

- Satu baris satu pelajar. `kelas` mesti sepadan dengan nama dalam table `kelas` (contoh "4 Amanah").
- Pembersihan sebelum import: buang pendua, tukar username kepada huruf kecil, buang ruang berlebihan, pastikan tiada IC dalam fail (jangan masukkan lajur IC). Maksimum 400 baris sekali muat naik, dipecah kepada kelompok 50 oleh frontend.
- Semakan selepas import: bilangan akaun sepadan dengan bilangan baris, setiap pelajar dalam kelas betul, `wajib_tukar_kata_laluan = true`, `kebenaran_penjaga = false`.
- Fail CSV kata laluan sementara yang dimuat turun: sel disanitasi (awalan `'` untuk nilai bermula `=`, `+`, `-`, `@`), disimpan oleh guru di tempat selamat, dan dipadam selepas diedarkan.

## 9. Backup & Retention

| Perkara | Peraturan |
|---------|-----------|
| Backup | Admin eksport table `profiles`, `sesi_main`, `statistik_pelajar` (CSV) setiap minggu dan simpan di storan sekolah yang selamat. Ketersediaan backup automatik pada free tier perlu disahkan. `schema.sql` dan `tokoh.json` sentiasa dalam repo. |
| Retention pelajar | Padam akaun dan data pelajar T5 dalam tempoh yang ditetapkan sekolah selepas SPM (cadangan: 3 bulan). Padam pelajar yang keluar sekolah. Medan `tarikh_tamat_retensi` membantu semakan. |
| Retention log | `log_audit` disimpan 2 tahun. Tidak mengandungi kata laluan. |
| Breach | Rujuk TRD seksyen 6 (tukar semua kata laluan, maklumkan pengetua dan pihak berkaitan secepat mungkin). |

---

# Lampiran A: Bank Kandungan Tokoh (`data/tokoh.json`)

Feature: F-03 (Kad Tokoh), F-04, F-05, F-06, F-07, F-08 dan F-10 (sumber soalan). Ini kandungan statik, bukan table database.

Sumber: Modul Al-Falah A+ Pendidikan Islam SPM MRSM (T4 Pelajaran 21 m/s 83-88; T5 Pelajaran 17 m/s 164-166). Tiada fakta ditambah daripada sumber lain kecuali medan `wafat_urutan_masihi` (lihat bawah). Semua nilai dalam `fakta` ialah tatasusunan teks.

## A.1 Struktur

Kategori fakta yang dibenarkan dan pemetaan ke kategori Papan Pertandingan (F-10):

| Kategori fakta | Nama dalam soalan | Kategori papan |
|----------------|-------------------|----------------|
| `nama_penuh`, `lahir`, `wafat`, `kuniyah`, `gelaran`, `jawatan` | Biodata | Biodata |
| `guru`, `murid` | Guru dan murid | Guru & Murid |
| `karya` | Karya | Karya |
| `usul`, `tersebar`, `tokoh_mazhab`, `sumbangan`, `organisasi`, `pendidikan`, `pekerjaan`, `perundangan` | Asas, sumbangan dan latar | Mazhab & Sumbangan |
| `keperibadian`, `kesungguhan`, `akhlak` | Keperibadian | Peribadi & Akhlak |

`fakta_id` = `<id tokoh>.<kategori fakta>`, contoh `T-03.karya`.

## A.2 Peraturan penjanaan soalan

1. Jenis A (tokoh ke fakta): nilai betul dipilih daripada tatasusunan tokoh. Pengganggu diambil daripada nilai kategori sama milik tokoh lain dan tidak boleh ada dalam tatasusunan tokoh yang betul. Jika pengganggu dalam skop kurang daripada 3, ambil daripada skop `semua`. Jika masih kurang, guna jumlah pilihan yang ada (minimum 2, iaitu betul atau salah), atau jenis lain.
2. Jenis B (fakta ke tokoh): hanya untuk nilai yang muncul pada satu tokoh sahaja dalam skop. Nilai kongsi (contoh "Abu Abdullah", "Qias", "Ijmak", "Al-Musnad" milik dua tokoh) tidak dijadikan soalan jenis B.
3. Kategori `nama_penuh`, `lahir`, `wafat` hanya sesuai sebagai jenis A. Kategori yang dipaparkan dalam soalan menggunakan nama tokoh dengan gelaran penuh.
4. Garis Masa (F-06) menggunakan `wafat_urutan_masihi` sebagai kunci susunan. Semasa pelajar menyusun, kad hanya menunjukkan ikon dan nama tokoh. Selepas jawab, nilai `wafat` daripada fakta dipaparkan seperti nota, tanpa nilai Masihi tambahan.
5. Fakta panjang (contoh `keperibadian`) dipaparkan sebagai pilihan ringkas dengan teks penuh. Elak soalan jenis B pada fakta yang terlalu serupa.

## A.3 Data

```json
{
  "versi": "1.0",
  "sumber": "Modul Al-Falah A+ Pendidikan Islam SPM MRSM (T4 m/s 83-88; T5 m/s 164-166)",
  "tokoh": [
    {
      "id": "T-01", "nama": "Imam Abu Hanifah", "pendek": "Abu Hanifah", "pelajaran": "t4",
      "ikon": "lightbulb", "warna": "#1D4ED8", "wafat_urutan_masihi": 767,
      "fakta": {
        "nama_penuh": ["Nu'man bin Tsabit al-Kufi"],
        "lahir": ["80 Hijrah di Kufah"],
        "wafat": ["150 Hijrah"],
        "kuniyah": ["Abu Hanifah"],
        "guru": ["Hammad bin Abi Sulaiman", "Ata' bin Yasar", "'Amru bin Dinar"],
        "murid": ["Abu Yusuf", "Muhammad bin al-Hasan as-Syaibani", "Zufar bin Huzail"],
        "karya": ["Al-Faraid", "Al-Fiqhu al-Akbar", "Al-A'limu wal-Mutaalim"],
        "usul": ["Fatwa para sahabat", "Qias", "Istihsan", "Ijmak", "Uruf"],
        "tersebar": ["Seluruh Asia Tengah dan Eropah"],
        "tokoh_mazhab": ["Abu al-Hasan al-Karkhi", "A'lauddin al-Kasani", "Ibnu A'bidin", "Muhammad al-Sarkhasi", "Jamaluddin az-Zailai'"],
        "kesungguhan": ["Mendalami ilmu fiqah kerana ilmu fiqah memerlukan kemahiran dan pertimbangan akal yang mendalam dalam menguasai sesuatu hukum dengan baik"],
        "keperibadian": ["Sangat memuliakan ilmu pengetahuan", "Kuat beribadah (solat malam, puasa sunat dan selalu khatam Al-Quran)", "Pemurah dan penyayang", "Tidak terpengaruh dengan tawaran pangkat dan kedudukan"]
      }
    },
    {
      "id": "T-02", "nama": "Imam Malik", "pendek": "Imam Malik", "pelajaran": "t4",
      "ikon": "book-marked", "warna": "#15803D", "wafat_urutan_masihi": 795,
      "fakta": {
        "nama_penuh": ["Malik bin Anas al-Madani"],
        "lahir": ["93 Hijrah di Madinah"],
        "wafat": ["179 Hijrah"],
        "kuniyah": ["Abu Abdullah"],
        "karya": ["Kitab al-Muwattak"],
        "usul": ["Amalan penduduk Madinah", "Qias", "Masalihu al-Mursalah"],
        "tersebar": ["Mesir, Andalus, Tunisia dan Afrika"],
        "tokoh_mazhab": ["Ibn Rusyd", "Imam Qurtubi", "Abu Bakar Ibn al-'Arabi", "Ibn Abdul Bar", "Syeikh ad-Dusuki"],
        "kesungguhan": ["Sanggup berpanas terik dan menahan kesejukan demi menuntut ilmu"],
        "keperibadian": ["Mencintai Rasulullah (tidak sanggup menunggang kuda dalam kota Madinah kerana menghormati jasad Rasulullah yang dimakamkan di sana)", "Berpegang pada prinsip murid mencari guru", "Memuliakan majlis pengajian hadis dengan pakaian bersih dan wangi-wangian", "Sanggup berkorban harta demi menuntut ilmu"]
      }
    },
    {
      "id": "T-03", "nama": "Imam as-Syafie", "pendek": "Imam Syafie", "pelajaran": "t4",
      "ikon": "compass", "warna": "#7E22CE", "wafat_urutan_masihi": 820,
      "fakta": {
        "nama_penuh": ["Muhammad bin Idris as-Syafie"],
        "lahir": ["150 Hijrah di Gaza"],
        "wafat": ["204 Hijrah"],
        "kuniyah": ["Abu Abdullah"],
        "guru": ["Imam Malik bin Anas", "Sufian bin Uyainah", "Muslim Khalid az-Zanji"],
        "karya": ["Al-Risalah", "Al-Umm", "Al-Musnad"],
        "usul": ["Ijmak", "Qias", "Istidlal"],
        "tersebar": ["Mesir, Iraq, Parsi, Syiria, Malaysia, China, Indonesia, Brunei, Pakistan dan India"],
        "tokoh_mazhab": ["Abu Ma'ali al-Juwaini", "Abu Hamid al-Ghazali", "Abu Ishak as-Syairazi", "Yahya bin Syarfu an-Nawawi", "Ibn Hajar al-Haithami"],
        "kesungguhan": ["Sanggup bermusafir jauh", "Berguru dengan ramai tokoh terkemuka sehingga ke Madinah, Baghdad dan Mesir"],
        "keperibadian": ["Sanggup tinggal bersama orang Badwi demi menguasai bahasa, kesusasteraan dan budaya Arab", "Sanggup bermusafir jauh demi kecintaan terhadap ilmu", "Berani menegakkan kebenaran ketika difitnah oleh puak Syiah dan berdepan khalifah Harun al-Rashid", "Sangat pemurah kepada fakir miskin walaupun hidup sederhana", "Tinggi sifat wara' dan kuat beribadah"]
      }
    },
    {
      "id": "T-04", "nama": "Imam Ahmad bin Hanbal", "pendek": "Imam Hanbal", "pelajaran": "t4",
      "ikon": "shield", "warna": "#B91C1C", "wafat_urutan_masihi": 855,
      "fakta": {
        "nama_penuh": ["Ahmad bin Muhammad bin Hambal"],
        "lahir": ["164 Hijrah di Baghdad"],
        "wafat": ["241 Hijrah"],
        "kuniyah": ["Abu Abdullah"],
        "guru": ["Imam as-Syafie", "Abu Yusuf al-Qadhi", "Ahmad bin Khalid"],
        "murid": ["Imam Hasan bin Musa", "Imam Hanbal bin Ishak", "Al-Walid bin Muslim"],
        "karya": ["Al-Musnad", "At-Tarikh", "Al-'Illah"],
        "usul": ["Fatwa para sahabat", "Qias", "Istishab"],
        "tersebar": ["Baghdad, Mesir dan Najd"],
        "tokoh_mazhab": ["Ibnu Qudamah al-Maqdisi", "Abdul Halim Ibnu Taimiyah", "Ibnu Qayyum al-Jauziyah", "Al-Qadhi Abu Ya'la al-Farra'", "Abu Bakar Ghulam al-Hilal"],
        "kesungguhan": ["Sanggup dipukul dan diseksa dalam penjara pada zaman Khalifah al-Makmun kerana bertegas mempertahankan pendirian Al-Quran bukan makhluk"],
        "keperibadian": ["Sentiasa menuntut ilmu walaupun telah bergelar imam yang masyhur", "Memiliki sifat pemaaf yang sangat tinggi", "Banyak membaca dan menghafaz Al-Quran sejak berusia 9 tahun", "Kuat beribadah nawafil", "Sanggup dipenjarakan kerana mempertahankan akidah"]
      }
    },
    {
      "id": "T-05", "nama": "Solehuddin al-Ayubi", "pendek": "Solehuddin", "pelajaran": "t5",
      "ikon": "castle", "warna": "#C2410C", "wafat_urutan_masihi": 1193,
      "fakta": {
        "nama_penuh": ["Yusuf bin Ayyub bin Syazi"],
        "lahir": ["532 Hijrah"],
        "wafat": ["589 Hijrah"],
        "jawatan": ["Pemerintah bagi Kerajaan al-Ayyubiyyah"],
        "akhlak": ["Menghormati para ulama", "Berani mempertahankan agama", "Prihatin terhadap kebajikan rakyat"],
        "guru": ["Ali bin al-Hasan bin Hibatullah bin Asakir ad-Damasyqi"],
        "sumbangan": ["Ketenteraan: membebaskan Baitul Maqdis daripada penguasaan tentera Salib", "Keilmuan: mengembalikan pegangan akidah Ahli Sunnah Wal Jamaah dalam sistem pendidikan", "Pentadbiran: mengubah dewan di istana menjadi hospital al-Bimaristan al-Atiq", "Pentadbiran: menyediakan gedung ubatan supaya ubat diagihkan mengikut gred kepada pesakit"]
      }
    },
    {
      "id": "T-06", "nama": "Hassan al-Banna", "pendek": "Hassan al-Banna", "pelajaran": "t5",
      "ikon": "megaphone", "warna": "#0E7490", "wafat_urutan_masihi": 1949,
      "fakta": {
        "nama_penuh": ["Hasan bin Ahmad bin Abdul Rahman Muhammad al-Banna"],
        "lahir": ["25 Syaaban 1323 Hijrah / 14 Oktober 1906 Masihi"],
        "wafat": ["1368 Hijrah / 12 Februari 1949 Masihi"],
        "jawatan": ["Mursyidul Am Ikhwanul Muslimin"],
        "akhlak": ["Memuliakan orang yang warak dan soleh", "Gigih menggerakkan usaha dakwah", "Berlapang dada apabila terdapat perbezaan pandangan"],
        "guru": ["Ahmad bin Abdul Rahman al-Banna", "Syeikh Muhammad Zahran"],
        "karya": ["Muzakaratu al-Dakwah wad-Da'iyah", "Risalah al-Ta'alim", "Al-Ma'thurat"],
        "organisasi": ["Mengasaskan pertubuhan Ikhwanul Muslimin"],
        "murid": ["Sayyid Qutb", "Hasan al-Hadhaibi", "Yusuf al-Qardhawi", "Mustafa bin Husni as-Siba'i"]
      }
    },
    {
      "id": "T-07", "nama": "Ahmad Ibrahim", "pendek": "Ahmad Ibrahim", "pelajaran": "t5",
      "ikon": "scale", "warna": "#475569", "wafat_urutan_masihi": 1999,
      "fakta": {
        "nama_penuh": ["Ahmad bin Muhammad Ibrahim"],
        "lahir": ["15 Mei 1916"],
        "wafat": ["17 April 1999"],
        "gelaran": ["Profesor Emeritus Tan Sri Doktor"],
        "pekerjaan": ["Pensyarah Kuliah Undang-undang di Universiti Islam Antarabangsa Malaysia", "Hakim Mahkamah Rayuan dan Mahkamah Syariah"],
        "akhlak": ["Suka menyebarkan ilmu", "Menjaga etika keadilan ketika mengendalikan kes perbicaraan"],
        "pendidikan": ["Victoria Bridge School, Singapura", "Raffles Institution, Singapura", "Raffles College, Singapura", "University of Cambridge"],
        "karya": ["Undang-undang Keluarga Islam di Malaysia", "Family Law in Malaysia", "Pelopor Jurnal Hukum", "Sistem Undang-undang di Malaysia", "Islamic Law in Malaysia"],
        "perundangan": ["Anggota Panel Pengasas Kuliah Undang-undang Universiti Islam Antarabangsa Malaysia", "Pengasas dan penggubal enakmen undang-undang Islam (Hudud dan Qisas) Kelantan pada tahun 1991"]
      }
    }
  ]
}
```

## A.4 Perkara yang perlu disahkan dengan buku teks

Perubahan saya kepada nota (pembetulan jelas) dan perkara yang dibiarkan seperti nota tetapi meragukan:

| Perkara | Dalam nota | Dalam data | Tindakan |
|---------|-----------|-----------|----------|
| Abu Hanifah, keperibadian 2 | "sentiasa melakukan kamu lain" (kemungkinan salah taip) | "solat malam" | Sahkan perkataan sebenar |
| Solehuddin, tajuk sumbangan | Soalan "dua sumbangan" tetapi tiga bidang disenaraikan (ketenteraan, keilmuan, pentadbiran) | Semua disenaraikan | Sahkan skema jawapan SPM |
| Solehuddin, "Batul Maqdis" | Salah eja | "Baitul Maqdis" | Betulkan |
| Imam Hanbal, tokoh mazhab | "Abdul Halim Ibnu Taimiyah" dan "Ibnu Qayyum al-Jauziyah" | Seperti nota | Sahkan ejaan dalam buku teks (kemungkinan Ibnu Taimiyah dan Ibnu Qayyim) |
| Hassan al-Banna, murid | "Hasan al-Hadhaibi" | Seperti nota | Sahkan ejaan |
| Imam Malik, karya | "Kitab al Muwattak" | "Kitab al-Muwattak" | Sahkan (kemungkinan al-Muwatta') |
| Ahmad Ibrahim, pendidikan | "Universiti of Cambridge" | "University of Cambridge" | Betulkan |
| `wafat_urutan_masihi` | Tiada dalam nota | 767, 795, 820, 855, 1193, 1949, 1999 | Nilai tahun Masihi anggaran untuk susunan Garis Masa sahaja, bukan daripada nota. Sahkan atau gantikan. |
| Rantaian Ilmu: Abu Yusuf | Murid Abu Hanifah "Abu Yusuf"; guru Imam Ahmad "Abu Yusuf al-Qadhi" | Dua nilai berasingan | Sahkan sama ada orang yang sama sebelum sambungan dipaparkan (`disahkan: false` sehingga disahkan) |
| Hijrah dalam soalan Garis Masa | Tarikh wafat dalam Hijrah (T4) dan Masihi (Ahmad Ibrahim) | Dipaparkan seperti nota | Tiada penukaran kalendar dipaparkan kepada pelajar |

---

# Lampiran B: Set Ujian Pra dan Pasca (`data/ujian.json`) [baharu 24/12/2026]

Feature: F-15. Dijana sekali menggunakan `js/soalan.js` (jenis A dan B mengikut A.2), disemak dan diluluskan guru, kemudian dibekukan. Jangan ubah selepas Ujian Pra pertama dijalankan, kerana perbandingan memerlukan soalan yang sama.

```json
{
  "versi": "1.0",
  "dibekukan": null,
  "set": {
    "t4": [
      { "item_id": "U4-01", "fakta_id": "T-03.karya", "jenis": "B", "soalan": "Karya: \"Al-Umm\". Siapakah tokoh ini?", "pilihan": ["Imam Abu Hanifah", "Imam Malik", "Imam as-Syafie", "Imam Ahmad bin Hanbal"] }
    ],
    "t5": []
  }
}
```

- T4: 20 soalan, sekurang-kurangnya 4 setiap tokoh, campuran jenis A dan B, semua kumpulan kategori A.1 diwakili.
- T5: 15 soalan, 5 setiap tokoh.
- Jawapan betul TIDAK disimpan dalam fail ini. Ia dalam `ujian_kunci` (lihat seksyen 3).

# Lampiran C: Rantaian Ilmu (`data/rantaian.json`) [baharu]

Feature: F-17. Setiap sambungan mesti merujuk fakta dalam `tokoh.json`.

```json
{
  "sambungan": [
    { "dari": "T-02", "ke": "T-03", "jenis": "guru", "sumber": "T-03.guru", "nilai": "Imam Malik bin Anas", "disahkan": true },
    { "dari": "T-03", "ke": "T-04", "jenis": "guru", "sumber": "T-04.guru", "nilai": "Imam as-Syafie", "disahkan": true },
    { "dari": "T-01", "ke": "Abu Yusuf", "jenis": "murid", "sumber": "T-01.murid", "nilai": "Abu Yusuf", "disahkan": true },
    { "dari": "Abu Yusuf", "ke": "T-04", "jenis": "guru", "sumber": "T-04.guru", "nilai": "Abu Yusuf al-Qadhi", "disahkan": false }
  ]
}
```

Sambungan pertama dan kedua dipaparkan kerana nilainya jelas merujuk tokoh dalam data. Sambungan keempat menunggu pengesahan (A.4).

