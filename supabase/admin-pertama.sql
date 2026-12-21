-- =====================================================================
-- Cipta baris profiles untuk akaun admin pertama (BSD seksyen 6 langkah 4)
-- SEBELUM jalankan:
--   1. Cipta user dalam Authentication > Users > Add user > Create new user
--      Email: admin.NAMA@pelajar.jejaktokoh.invalid  (tukar NAMA, huruf kecil)
--      Password: kata laluan kuat, tandakan "Auto Confirm User".
--   2. Tukar TIGA nilai di bawah (dalam tanda petik), kemudian Run.
-- =====================================================================
do $$
declare
  v_username     text := 'admin.nama';          -- sama seperti bahagian sebelum @ dalam email
  v_nama_penuh   text := 'Nama Penuh Admin';
  v_nama_paparan text := 'Admin';               -- maksimum 20 aksara
  v_id uuid;
begin
  select id into v_id from auth.users
  where lower(email) in (v_username || '@pelajar.jejaktokoh.invalid',
                         v_username || '@example.org');
  if v_id is null then
    raise exception 'Tiada user dengan email %@pelajar.jejaktokoh.invalid. Semak langkah 1.', v_username;
  end if;

  insert into public.profiles (id, username, nama_penuh, nama_paparan, role,
                               wajib_tukar_kata_laluan, kebenaran_penjaga)
  values (v_id, v_username, v_nama_penuh, v_nama_paparan, 'admin', false, false)
  on conflict (id) do update set role = 'admin', aktif = true;

  insert into public.statistik_pelajar (user_id) values (v_id) on conflict do nothing;
  insert into public.log_audit (actor_id, tindakan, sasaran) values (v_id, 'cipta_admin', v_username);
  raise notice 'Siap: % kini admin.', v_username;
end $$;

select username, role, aktif, wajib_tukar_kata_laluan from public.profiles where role = 'admin';
