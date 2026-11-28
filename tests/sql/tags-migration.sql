do $$ begin
 if exists(select 1 from private.tag_migration_snapshot old left join public.category c using(category_id) where c.category_id is null) then raise exception 'Migration lost existing category IDs'; end if;
 if exists(select 1 from private.tag_assignment_snapshot old left join public.club_category cc using(club_id,category_id) where cc.club_id is null) then raise exception 'Migration lost existing assignments'; end if;
 if (select count(*) from public.category where tag_origin='official' and tag_status='active')<>70 then raise exception 'Expected exactly 70 official tags'; end if;
 if (select count(distinct type_id) from public.category where tag_origin='official')<>8 then raise exception 'Expected 8 official groups'; end if;
 if (select count(*) from public.category where tag_origin='legacy')<>74 then raise exception 'Expected 74 retained legacy categories'; end if;
 if (select category_id from public.category where category_name='Computer Science')<>(select category_id from private.tag_migration_snapshot where category_name='Computer Science') then raise exception 'Official ID changed'; end if;
 if not exists(select 1 from public.category where category_name='Gaming' and tag_origin='legacy' and canonical_category_id=(select category_id from public.category where category_name='Video Games')) then raise exception 'Legacy alias mapping missing'; end if;
end $$;
delete from public.club where name='Tag Migration Preservation Fixture';
delete from auth.users where id='00000000-0000-0000-0000-000000000051';
