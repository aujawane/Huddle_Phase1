begin;
create function pg_temp.assert_tag(ok boolean,label text) returns void language plpgsql as $$ begin if ok is distinct from true then raise exception 'Tag assertion failed: %',label; end if; end $$;
insert into auth.users values('00000000-0000-0000-0000-000000000061','tag-owner@example.test'),('00000000-0000-0000-0000-000000000062','tag-stranger@example.test');
select university_id as campus_id from public.university where domain='sdsu.edu' \gset
select category_id as official_id from public.category where category_name='Computer Science' \gset
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000061',true);
select jsonb_build_object('university_id',:campus_id,'name','Tag Security Private Origin','description','','status','pending','categories',jsonb_build_array(:official_id),'custom_tags',jsonb_build_array('  Robotics   Competitions  '),'meetings','[]'::jsonb,'links','[]'::jsonb) as payload \gset
select public.save_club(null,:'payload'::jsonb) as origin_id \gset
select category_id as custom_id from public.category where normalized_name='robotics competitions' \gset
select pg_temp.assert_tag((select count(*)=1 from public.club_category where club_id=:origin_id and category_id=:custom_id),'custom creation/assignment atomic');
select pg_temp.assert_tag(public.search_tags('computer')->'tags' @> jsonb_build_array(jsonb_build_object('category_name','Computer Science')),'official search');
select pg_temp.assert_tag(public.search_tags('robotics')->'tags' @> jsonb_build_array(jsonb_build_object('category_name','Robotics Competitions','tag_origin','custom')),'custom search');
select pg_temp.assert_tag(public.search_tags('coding')->'tags' @> jsonb_build_array(jsonb_build_object('category_name','Software Development','exact_match',true)),'canonical alias suggestion');
select set_config('huddle.tag_payload',:'payload',true);
select set_config('huddle.origin_id',:'origin_id',true);
-- Strong metadata remains private even to ordinary managers.
do $$ begin perform origin_club_id from public.category; raise exception 'Origin ID leaked'; exception when insufficient_privilege then null; end $$;
set role anon;
select set_config('request.jwt.claim.sub','',true);
select pg_temp.assert_tag((select origin_club_name is null from public.tag_catalog(array[:custom_id]::bigint[])),'private origin name hidden');
select pg_temp.assert_tag(not (public.search_tags('Robotics Competitions')::text like '%Tag Security Private Origin%'),'search cannot leak pending origin');
do $$ begin perform origin_club_id from public.category; raise exception 'Anonymous origin ID leaked'; exception when insufficient_privilege then null; end $$;
select pg_temp.assert_tag(not has_table_privilege('authenticated','public.category','update'),'official library not writable');
select pg_temp.assert_tag(not has_function_privilege('authenticated',(select p.oid from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid=p.pronamespace where n.nspname='private' and p.proname='save_club_base'),'execute'),'old write surface inaccessible');
do $$ begin perform public.save_club(current_setting('huddle.origin_id')::bigint,current_setting('huddle.tag_payload')::jsonb); raise exception 'Anonymous save allowed'; exception when insufficient_privilege then null; end $$;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000062',true);
do $$ begin perform public.save_club(current_setting('huddle.origin_id')::bigint,current_setting('huddle.tag_payload')::jsonb); raise exception 'Unauthorized tag changes allowed'; exception when insufficient_privilege then null; end $$;
select public.save_club(null,:'payload'::jsonb || jsonb_build_object('name','Tag Security Reuse','custom_tags',jsonb_build_array('ROBOTICS competitions'))) as reused_id \gset
select pg_temp.assert_tag((select count(*)=1 from public.category where normalized_name='robotics competitions'),'case/whitespace duplicates reused');
select pg_temp.assert_tag((select count(*)=1 from public.club_category where club_id=:reused_id and category_id=:custom_id),'other clubs reuse existing custom');
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000061',true);
-- Abusive, empty and malformed names never leave custom rows or clubs.
do $$ declare n text; begin
 foreach n in array array['','x','<script>','fuck this',repeat('x',41)] loop
  begin
   perform public.save_club(null,current_setting('huddle.tag_payload')::jsonb || jsonb_build_object('name','Tag Invalid '||left(n,50),'custom_tags',jsonb_build_array(n)));
   raise exception 'FAIL: invalid tag accepted';
  exception when raise_exception then if sqlerrm like 'FAIL:%' then raise; end if; end;
 end loop;
end $$;
do $$ begin
 perform public.save_club(null,current_setting('huddle.tag_payload')::jsonb || jsonb_build_object('name','Tag Too Many','categories',(select jsonb_agg(category_id) from (select category_id from public.category where tag_origin='official' limit 9) x),'custom_tags','[]'::jsonb));
 raise exception 'FAIL: nine tags allowed';
exception when raise_exception then if sqlerrm like 'FAIL:%' then raise; end if; end $$;
do $$ begin
 perform public.save_club(null,current_setting('huddle.tag_payload')::jsonb || '{"name":"Four Custom","custom_tags":["Alpha Crafts","Beta Crafts","Gamma Crafts","Delta Crafts"]}'::jsonb);
 raise exception 'FAIL: four custom allowed';
exception when raise_exception then if sqlerrm like 'FAIL:%' then raise; end if; end $$;
do $$ begin
 perform public.save_club(null,current_setting('huddle.tag_payload')::jsonb || '{"name":"No Official","status":"active","categories":[],"custom_tags":["Only Custom"]}'::jsonb);
 raise exception 'FAIL: active club without official allowed';
exception when raise_exception then if sqlerrm like 'FAIL:%' then raise; end if; end $$;
select pg_temp.assert_tag((select count(*)=0 from public.category where category_name='Only Custom'),'failed publication rolls back new tag');
select pg_temp.assert_tag((select count(*)=0 from public.club where name='No Official'),'failed publication rolls back parent');
select public.save_club(null,:'payload'::jsonb || '{"name":"Three Custom","custom_tags":["Alpha Crafts","Beta Crafts","Gamma Crafts"]}'::jsonb) as three_id \gset
select set_config('huddle.three_id',:'three_id',true);
do $$ begin
 perform public.save_club(current_setting('huddle.three_id')::bigint,current_setting('huddle.tag_payload')::jsonb || jsonb_build_object('name','Three Custom','categories',(select jsonb_agg(category_id) from public.club_category where club_id=current_setting('huddle.three_id')::bigint),'custom_tags',jsonb_build_array('Fourth Craft')));
 raise exception 'FAIL: existing+new custom limit bypassed';
exception when raise_exception then if sqlerrm like 'FAIL:%' then raise; end if; end $$;
-- Whitespace/NFKC and canonical aliases do not create redundant custom tags.
select public.save_club(null,:'payload'::jsonb || '{"name":"Canonical Reuse","custom_tags":["coding"]}'::jsonb) as canonical_club \gset
select pg_temp.assert_tag((select count(*)=0 from public.category where normalized_name='coding'),'canonical alias not recreated');
select pg_temp.assert_tag((select count(*)=1 from public.club_category cc join public.category c using(category_id) where cc.club_id=:canonical_club and c.category_name='Software Development'),'canonical tag assigned');
select pg_temp.assert_tag(public.normalize_tag_name('  Ｒｏｂｏｔｉｃｓ   Competitions ')=public.normalize_tag_name('Robotics Competitions'),'NFKC/space normalization');
select public.save_club(:origin_id,:'payload'::jsonb || '{"status":"active"}'::jsonb);
set role anon;
select set_config('request.jwt.claim.sub','',true);
select pg_temp.assert_tag((select origin_club_name='Tag Security Private Origin' from public.tag_catalog(array[:custom_id]::bigint[])),'active origin name visible');
select pg_temp.assert_tag((public.search_clubs(:campus_id,'Robotics Competitions')->>'total')::int=1,'custom keyword discovers active club');
select pg_temp.assert_tag((public.search_clubs(:campus_id,'',array[:official_id]::bigint[])->>'total')::int=1,'official filter preserved');
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000061',true);
select public.save_club(:origin_id,:'payload'::jsonb || '{"custom_tags":[],"status":"pending"}'::jsonb);
select pg_temp.assert_tag((select count(*)=0 from public.club_category where club_id=:origin_id and category_id=:custom_id),'removal persists');
select public.delete_club(:origin_id);
select pg_temp.assert_tag((select count(*)=1 from public.category where category_id=:custom_id),'origin metadata retained after club deletion');
reset role;
select pg_temp.assert_tag((select origin_club_id=:origin_id from public.category where category_id=:custom_id),'historical origin ID retained');
set constraints all immediate;
rollback;
