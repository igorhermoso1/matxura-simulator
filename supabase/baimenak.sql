-- Run after schema.sql. Newer Supabase projects no longer expose new tables to the API automatically:
-- grant them explicitly to logged-in users only (anon gets nothing; RLS still decides which rows).
grant usage on schema public to authenticated;
grant select, insert, update, delete on profilak, matxurak, ebazpenak, esleipenak to authenticated;
grant usage on sequence matxura_seq to authenticated;
revoke all on profilak, matxurak, ebazpenak, esleipenak from anon;
