-- =====================================================================
-- Beri akses penuh kepada service_role (digunakan Edge Functions sahaja).
-- Perlu untuk projek Supabase yang tidak memberi akses ini secara automatik.
-- service_role hanya wujud di server (Edge Function), tidak di browser.
-- Selamat dijalankan semula.
-- =====================================================================
create temp table semakan_sebelum as
select has_table_privilege('service_role', 'public.profiles', 'SELECT')
   and has_table_privilege('service_role', 'public.profiles', 'INSERT') as boleh;

grant usage on schema public to service_role;
grant all on all tables    in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
alter default privileges in schema public grant all on tables    to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;

select (select boleh from semakan_sebelum) as sebelum,
       has_table_privilege('service_role', 'public.profiles', 'SELECT')
   and has_table_privilege('service_role', 'public.profiles', 'INSERT')
   and has_table_privilege('service_role', 'public.log_audit', 'INSERT')
   and has_table_privilege('service_role', 'public.statistik_pelajar', 'INSERT') as selepas;
