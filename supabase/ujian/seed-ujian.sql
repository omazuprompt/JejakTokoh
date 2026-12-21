-- =====================================================================
-- DATA UJIAN Fasa 0 (bukan data sebenar). Padam dengan buang-ujian.sql
-- sebelum sistem dilancarkan.
-- SEBELUM jalankan: cipta dua user dalam Authentication > Users > Add user
--   ujian.a@pelajar.jejaktokoh.invalid   (Auto Confirm User)
--   ujian.b@pelajar.jejaktokoh.invalid   (Auto Confirm User)
-- =====================================================================
do $$
declare
  v_a uuid; v_b uuid; v_kelas uuid;
begin
  select id into v_a from auth.users where lower(email) in ('ujian.a@pelajar.jejaktokoh.invalid','ujian.a@example.org');
  select id into v_b from auth.users where lower(email) in ('ujian.b@pelajar.jejaktokoh.invalid','ujian.b@example.org');
  if v_a is null or v_b is null then
    raise exception 'Akaun ujian.a atau ujian.b belum dicipta dalam Authentication > Users.';
  end if;

  insert into public.kelas (nama, tingkatan, tahun) values ('Kelas Ujian', 4, 2026)
  on conflict (nama, tahun) do nothing;
  select id into v_kelas from public.kelas where nama = 'Kelas Ujian' and tahun = 2026;

  -- A dan B dalam kelas yang SAMA: ujian paling ketat (rakan sekelas pun tak boleh nampak)
  insert into public.profiles (id, username, nama_penuh, nama_paparan, role, kelas_id, kebenaran_penjaga)
  values (v_a, 'ujian.a', 'Pelajar Ujian A', 'Ujian A', 'pelajar', v_kelas, true),
         (v_b, 'ujian.b', 'Pelajar Ujian B', 'Ujian B', 'pelajar', v_kelas, true)
  on conflict (id) do nothing;

  insert into public.statistik_pelajar (user_id, jumlah_xp, jumlah_sesi)
  values (v_a, 50, 1), (v_b, 90, 1) on conflict do nothing;

  insert into public.sesi_main (user_id, permainan, skop, jumlah_soalan, betul, tempoh_saat, xp)
  select v_a, 'siapa_aku', 't4', 10, 3, 120, 50
  where not exists (select 1 from public.sesi_main where user_id = v_a);
  insert into public.sesi_main (user_id, permainan, skop, jumlah_soalan, betul, tempoh_saat, xp)
  select v_b, 'padan_fakta', 't5', 6, 6, 90, 90
  where not exists (select 1 from public.sesi_main where user_id = v_b);

  insert into public.kemajuan_fakta (user_id, fakta_id, salah) values
    (v_a, 'T-01.karya', 1), (v_b, 'T-06.murid', 1) on conflict do nothing;
  insert into public.lencana_pelajar (user_id, kod) values
    (v_a, 'pertama'), (v_b, 'pertama') on conflict do nothing;
  insert into public.log_audit (tindakan, sasaran) values ('seed_ujian', 'ujian.a, ujian.b');
  raise notice 'Data ujian siap.';
end $$;

select p.username, p.role, k.nama as kelas, s.jumlah_xp
from public.profiles p left join public.kelas k on k.id = p.kelas_id
left join public.statistik_pelajar s on s.user_id = p.id
order by p.role, p.username;
