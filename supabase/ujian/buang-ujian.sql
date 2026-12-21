-- Padam semua data ujian Fasa 0. Akaun ujian.a dan ujian.b dalam
-- Authentication > Users juga perlu dipadam (padam di sana akan
-- memadam data berkaitan secara automatik).
delete from public.profiles where username in ('ujian.a','ujian.b');
delete from public.kelas where nama = 'Kelas Ujian' and tahun = 2026;
select 'Data ujian dibuang. Padam juga user ujian.a dan ujian.b di Authentication > Users.' as status;
