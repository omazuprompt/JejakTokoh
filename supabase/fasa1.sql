-- =====================================================================
-- Jejak Tokoh: Fasa 1 (RPC). Jalankan dalam SQL Editor SELEPAS schema.sql.
-- Selamat dijalankan semula (create or replace).
--   selesai_tukar_kata_laluan()   S-02
--   tanda_kebenaran(uuid, bool)   S-14
--   (simpan_sesi dipindah ke fasa2b.sql)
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

-- simpan_sesi(...) kini dalam fasa2b.sql (dikemas kini untuk F-14 Peta Kekeliruan).

-- ---------- Kuasa ----------
revoke execute on function public.fakta_sah(), public.hari_ini_my(),
  public.selesai_tukar_kata_laluan(), public.tanda_kebenaran(uuid, boolean)
  from public, anon;
grant execute on function public.selesai_tukar_kata_laluan(), public.tanda_kebenaran(uuid, boolean)
  to authenticated;

select 'Fasa 1 SQL siap: 2 RPC dipasang. Jalankan fasa2b.sql seterusnya.' as status;
