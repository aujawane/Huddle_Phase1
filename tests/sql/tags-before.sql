-- Test fixture before 0005, representing an existing active club with legacy data.
create table private.tag_migration_snapshot as select * from public.category;
insert into auth.users values('00000000-0000-0000-0000-000000000051','tag-preservation@example.test');
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000051',false);
select public.save_club(null,jsonb_build_object('university_id',(select min(university_id) from public.university),'name','Tag Migration Preservation Fixture','description','','status','active','categories',jsonb_build_array((select category_id from public.category where category_name='Gaming')),'meetings','[]'::jsonb,'links','[]'::jsonb));
reset role;
create table private.tag_assignment_snapshot as select * from public.club_category;
