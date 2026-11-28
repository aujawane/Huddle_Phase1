\set ON_ERROR_STOP on
begin;
create function pg_temp.assert_true(ok boolean, label text) returns void language plpgsql as $$
begin if ok is distinct from true then raise exception 'FAIL: %', label; end if; end; $$;
select pg_temp.assert_true((select count(*)=10 and bool_and(relrowsecurity) from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r'), 'RLS on all ten tables');
select pg_temp.assert_true(not has_function_privilege('anon','public.save_club(bigint,jsonb)','execute'), 'anonymous save denied');
select pg_temp.assert_true(not has_function_privilege('anon','public.delete_club(bigint)','execute'), 'anonymous delete denied');
select pg_temp.assert_true(not has_table_privilege('authenticated','public.club_manager','insert'), 'ownership cannot be self-assigned');
select pg_temp.assert_true(not has_table_privilege('authenticated','public.club','update'), 'direct club mutation denied');
select pg_temp.assert_true(not has_schema_privilege('authenticated','private','usage'), 'private schema hidden');
select pg_temp.assert_true((select count(*)=10 from public.university), 'university reference data');
select pg_temp.assert_true((select count(*)>100 from public.category), 'interest reference data');
select pg_temp.assert_true((select count(*)=0 from public.club), 'no fabricated clubs seeded');
insert into auth.users values('00000000-0000-0000-0000-000000000001','owner@example.test'),('00000000-0000-0000-0000-000000000002','stranger@example.test');
select university_id as campus_id from public.university where domain='sdsu.edu' \gset
select category_id as category_id from public.category where category_name='Computer Science' \gset
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
select jsonb_build_object('university_id',:campus_id,'name','Security Test Club','description','Coding and community','status','pending','categories',jsonb_build_array(:category_id),'meetings','[{"day_of_week":0,"start_time":"10:00","end_time":"11:00","building":"Test Hall","room":"1"}]'::jsonb,'links','[{"link_type":"Website","url":"https://example.com"}]'::jsonb) as payload \gset
select public.save_club(null,:'payload'::jsonb) as club_id \gset
select pg_temp.assert_true((select count(*)=1 from public.club_manager), 'creator assigned automatically');
select pg_temp.assert_true(public.club_document(:club_id)->>'status'='pending','owner can read draft');
select pg_temp.assert_true((select count(*)=1 from public.meeting),'owner can read draft meeting');
select pg_temp.assert_true((select count(*)=1 from public.location),'owner can read draft location');
-- Anonymous reads must not leak hidden club associations.
set role anon;
select set_config('request.jwt.claim.sub','',true);
select pg_temp.assert_true(public.club_document(:club_id) is null,'draft profile hidden');
select pg_temp.assert_true((select count(*)=0 from public.club_category),'draft interests hidden');
select pg_temp.assert_true((select count(*)=0 from public.meeting),'draft meetings hidden');
select pg_temp.assert_true((select count(*)=0 from public.club_link),'draft links hidden');
select pg_temp.assert_true((select count(*)=0 from public.location),'draft locations hidden');
select pg_temp.assert_true((public.search_clubs(:campus_id)->>'total')::int=0,'draft excluded from search');
select pg_temp.assert_true((select count(*)=1 from public.find_universities('sdsu')),'domain autocomplete');
select pg_temp.assert_true((select count(*)=0 from public.find_universities('%,name.ilike.*')),'filter grammar treated literally');
-- A second signed-in account cannot claim or mutate another club.
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
select pg_temp.assert_true((select count(*)=0 from public.manager),'other manager profile private');
select pg_temp.assert_true((select count(*)=0 from public.club_manager),'other assignments private');
select pg_temp.assert_true(public.club_document(:club_id) is null,'other manager cannot read draft');
select set_config('huddle.test_club',:'club_id',true);
select set_config('huddle.test_payload',:'payload',true);
do $$ begin
  perform public.save_club(current_setting('huddle.test_club')::bigint,current_setting('huddle.test_payload')::jsonb);
  raise exception 'FAIL: unauthorized save succeeded';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform public.delete_club(current_setting('huddle.test_club')::bigint);
  raise exception 'FAIL: unauthorized delete succeeded';
exception when insufficient_privilege then null; end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
-- Failure after updating parent must roll back the entire aggregate.
do $$ begin
  perform public.save_club(current_setting('huddle.test_club')::bigint,current_setting('huddle.test_payload')::jsonb || '{"name":"Should Roll Back","links":[{"link_type":"Bad","url":"javascript:alert(1)"}]}'::jsonb);
  raise exception 'FAIL: unsafe URL accepted';
exception when check_violation then null; end $$;
select pg_temp.assert_true(public.club_document(:club_id)->>'name'='Security Test Club','failed save rolls back parent');
select pg_temp.assert_true((select count(*)=1 from public.meeting),'failed save preserves meetings');
select public.save_club(:club_id,:'payload'::jsonb || '{"status":"active"}'::jsonb);
set role anon;
select set_config('request.jwt.claim.sub','',true);
select pg_temp.assert_true(public.club_document(:club_id)->>'name'='Security Test Club','active club public');
select pg_temp.assert_true((select count(*)=1 from public.meeting),'active meetings public');
select pg_temp.assert_true((public.search_clubs(:campus_id,'coding',array[:category_id]::bigint[],'[{"days":[0],"start":"10:00","end":"11:00"}]')->>'total')::int=1,'Sunday and full containment match');
select pg_temp.assert_true((public.search_clubs(:campus_id,'',array[]::bigint[],'[{"days":[0],"start":"10:30","end":"11:30"}]')->>'total')::int=0,'partial overlap excluded');
select pg_temp.assert_true((public.search_clubs(:campus_id,'',array[]::bigint[],'[{"days":[1],"start":"","end":""}]')->>'total')::int=0,'other weekday excluded');
select pg_temp.assert_true((public.search_clubs(:campus_id,'',array[]::bigint[],'[{"days":[1],"start":"","end":""},{"days":[0],"start":"","end":""}]')->>'total')::int=1,'availability slots OR together');
select pg_temp.assert_true((public.search_clubs(:campus_id,'%')->>'total')::int=0,'wildcards treated literally');
select pg_temp.assert_true(jsonb_array_length(public.search_clubs(:campus_id,'',array[]::bigint[],'[]',2)->'clubs')=0,'page boundary honored');
do $$ begin
  perform public.search_clubs(1,'',array[]::bigint[],'[{"days":[7]}]');
  raise exception 'FAIL: invalid weekday accepted';
exception when raise_exception then if sqlerrm like 'FAIL:%' then raise; end if; end $$;
-- Unknown end-times cannot satisfy a bounded slot.
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
select public.save_club(:club_id,:'payload'::jsonb || '{"status":"active","meetings":[{"day_of_week":0,"start_time":"10:00","end_time":null,"building":"","room":""}]}'::jsonb);
select pg_temp.assert_true((public.search_clubs(:campus_id,'',array[]::bigint[],'[{"days":[0],"start":"09:00","end":"12:00"}]')->>'total')::int=0,'unknown end not a time match');
select public.delete_club(:club_id);
select pg_temp.assert_true(public.club_document(:club_id) is null,'owner delete works');
select pg_temp.assert_true((select count(*)=0 from public.meeting),'meeting cascade');
select pg_temp.assert_true((select count(*)=0 from public.club_link),'link cascade');
select pg_temp.assert_true((select count(*)=0 from public.club_category),'interest cascade');
select pg_temp.assert_true((select count(*)=0 from public.club_manager),'assignment cascade');
reset role;
-- Reference migration is safe to replay and uses names, never assumed identity IDs.
\i supabase/migrations/0003_reference_data.sql
select pg_temp.assert_true((select count(*)=10 from public.university),'reference seed idempotent');
rollback;
