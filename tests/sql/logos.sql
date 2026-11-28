begin;
insert into auth.users values('00000000-0000-0000-0000-000000000011','logo-owner@example.test'),('00000000-0000-0000-0000-000000000012','logo-stranger@example.test');
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000011',true);
select public.save_club(null,jsonb_build_object('university_id',(select min(university_id) from public.university),'name','Logo Security Test','description','','status','pending','categories',jsonb_build_array((select category_id from public.category where category_name='Computer Science')),'meetings','[]'::jsonb,'links','[]'::jsonb)) as logo_club \gset
select :'logo_club'||'/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa.webp' as logo_path \gset
insert into storage.objects(bucket_id,name) values('huddle-club-logos',:'logo_path');
select public.set_club_logo(:logo_club,:'logo_path');
select set_config('huddle.logo_club',:'logo_club',true);
select set_config('huddle.logo_path',:'logo_path',true);
set role anon;
select set_config('request.jwt.claim.sub','',true);
do $$ begin if exists(select 1 from storage.objects) then raise exception 'Draft logo leaked'; end if; end $$;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000012',true);
do $$ begin
  perform public.set_club_logo(current_setting('huddle.logo_club')::bigint,null);
  raise exception 'Unauthorized logo mutation succeeded';
exception when insufficient_privilege then null; end $$;
do $$ begin
  insert into storage.objects values('huddle-club-logos',current_setting('huddle.logo_club')||'/bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb.webp');
  raise exception 'Unauthorized upload succeeded';
exception when insufficient_privilege then null; end $$;
delete from storage.objects;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000011',true);
do $$ begin if not exists(select 1 from storage.objects) then raise exception 'Other manager deleted logo'; end if; end $$;
-- Existing save RPC preserves a separately managed logo.
select public.save_club(:logo_club,jsonb_build_object('university_id',(select min(university_id) from public.university),'name','Logo Security Test','description','','status','active','categories',jsonb_build_array((select category_id from public.category where category_name='Computer Science')),'meetings','[]'::jsonb,'links','[]'::jsonb));
set role anon;
select set_config('request.jwt.claim.sub','',true);
do $$ begin if (select count(*) from storage.objects)<>1 then raise exception 'Active logo unavailable'; end if; end $$;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000011',true);
select public.set_club_logo(:logo_club,null);
delete from storage.objects where name=:'logo_path';
rollback;
