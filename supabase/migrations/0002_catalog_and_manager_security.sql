-- Additive follow-up: 0001 remains unchanged for migration provenance.
-- Apply 0001, 0002, and 0003 in order before enabling traffic, after explicit remote approval.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- Explicit privileges: RLS controls visibility; writes only via vetted RPCs.
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.university, public.club, public.category_type, public.category,
  public.club_category, public.location, public.meeting, public.club_link to anon, authenticated;
grant select on public.manager, public.club_manager to authenticated;

create policy "Managers can read assigned clubs" on public.club for select to authenticated
using (exists (select 1 from public.club_manager cm join public.manager m using (manager_id)
  where cm.club_id = club.club_id and m.auth_user_id = (select auth.uid())));

drop policy "Club categories are publicly readable" on public.club_category;
drop policy "Meetings are publicly readable" on public.meeting;
drop policy "Club links are publicly readable" on public.club_link;
drop policy "Locations are publicly readable" on public.location;
create policy "Visible club categories" on public.club_category for select to anon, authenticated
using (exists (select 1 from public.club c where c.club_id = club_category.club_id));
create policy "Visible club meetings" on public.meeting for select to anon, authenticated
using (exists (select 1 from public.club c where c.club_id = meeting.club_id));
create policy "Visible club links" on public.club_link for select to anon, authenticated
using (exists (select 1 from public.club c where c.club_id = club_link.club_id));
create policy "Visible meeting locations" on public.location for select to anon, authenticated
using (exists (select 1 from public.meeting m where m.location_id = location.location_id));

alter table public.club add constraint club_name_length check (length(trim(name)) between 1 and 120);
alter table public.club add constraint club_description_length check (length(description) <= 5000);
alter table public.club_manager add constraint club_manager_role check (role in ('owner','editor'));
alter table public.club_link add constraint club_link_safe_url check (url ~* '^https?://[^[:space:]]+$' and length(url) <= 2000);
alter table public.club_link add constraint club_link_label_length check (length(trim(link_type)) between 1 and 60);
create index club_manager_club_idx on public.club_manager(club_id);
create index club_category_category_idx on public.club_category(category_id);
create index meeting_location_idx on public.meeting(location_id);

create function private.enforce_meeting_campus() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.location_id is not null and not exists (
    select 1 from public.club c join public.location l on l.university_id=c.university_id
    where c.club_id=new.club_id and l.location_id=new.location_id
  ) then raise exception 'Meeting location must belong to the club campus'; end if;
  return new;
end;
$$;
create trigger meeting_campus before insert or update on public.meeting
for each row execute function private.enforce_meeting_campus();

create function private.stamp_club() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.university_id <> old.university_id then raise exception 'Club campus cannot change'; end if;
  new.updated_at = now(); return new;
end;
$$;
create trigger stamp_club before update on public.club for each row execute function private.stamp_club();

create function public.find_universities(p_query text) returns setof public.university
language sql stable security invoker set search_path = '' as $$
  select u.* from public.university u
  where length(trim(p_query)) between 2 and 120 and
    (strpos(lower(u.name),lower(trim(p_query))) > 0 or strpos(lower(u.domain::text),lower(trim(p_query))) > 0)
  order by u.name limit 8;
$$;

create function public.club_document(p_club_id bigint) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select to_jsonb(c) || jsonb_build_object(
    'university', (select to_jsonb(u) from public.university u where u.university_id=c.university_id),
    'categories', coalesce((select jsonb_agg(jsonb_build_object('category_id',cat.category_id,'category_name',cat.category_name,'type_id',t.type_id,'type_name',t.type_name) order by cat.category_name)
      from public.club_category cc join public.category cat using(category_id) join public.category_type t using(type_id) where cc.club_id=c.club_id),'[]'::jsonb),
    'meetings', coalesce((select jsonb_agg(jsonb_build_object('day_of_week',m.day_of_week,'start_time',m.start_time,'end_time',m.end_time,'building',l.building,'room',l.room) order by m.day_of_week,m.start_time,m.meeting_id)
      from public.meeting m left join public.location l using(location_id) where m.club_id=c.club_id),'[]'::jsonb),
    'links', coalesce((select jsonb_agg(jsonb_build_object('link_type',l.link_type,'url',l.url) order by l.link_id) from public.club_link l where l.club_id=c.club_id),'[]'::jsonb)
  ) from public.club c where c.club_id=p_club_id;
$$;

create function public.search_clubs(p_university_id bigint, p_query text default '', p_categories bigint[] default '{}', p_slots jsonb default '[]', p_page integer default 1)
returns jsonb language plpgsql stable security invoker set search_path = '' as $$
declare result jsonb; slot jsonb;
begin
  if p_page is null or p_page < 1 or p_page > 10000 or p_query is null or length(p_query)>120
    or p_categories is null or cardinality(p_categories)>30 or p_slots is null
    or jsonb_typeof(p_slots)<>'array' then raise exception 'Invalid search'; end if;
  if jsonb_array_length(p_slots)>10 then raise exception 'Too many slots'; end if;
  for slot in select value from jsonb_array_elements(p_slots) loop
    if jsonb_typeof(slot->'days') is distinct from 'array' then raise exception 'Invalid days'; end if;
    if jsonb_array_length(slot->'days')>7 or exists(select 1 from jsonb_array_elements_text(slot->'days') d where d !~ '^[0-6]$') then raise exception 'Invalid days'; end if;
    if coalesce(slot->>'start','')<>'' or coalesce(slot->>'end','')<>'' then
      if coalesce(slot->>'start','') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' or coalesce(slot->>'end','') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
        or (slot->>'end') <= (slot->>'start') then raise exception 'Invalid times'; end if;
    end if;
  end loop;
  with matches as materialized (
    select c.club_id,c.name from public.club c where c.status='active' and c.university_id=p_university_id
      and (p_query='' or strpos(lower(c.name || ' ' || c.description),lower(p_query))>0)
      and (cardinality(p_categories)=0 or exists(select 1 from public.club_category cc where cc.club_id=c.club_id and cc.category_id=any(p_categories)))
      and (jsonb_array_length(p_slots)=0 or exists(
        select 1 from public.meeting m cross join jsonb_array_elements(p_slots) s
        where m.club_id=c.club_id
          and (jsonb_array_length(s->'days')=0 or (s->'days') @> to_jsonb(m.day_of_week))
          and (coalesce(s->>'start','')='' or (m.start_time >= (s->>'start')::time and m.end_time is not null and m.end_time <= (s->>'end')::time))
      ))
  ), page as (select * from matches order by name,club_id limit 12 offset ((p_page-1)*12))
  select jsonb_build_object('total',(select count(*) from matches),'clubs',coalesce((select jsonb_agg(public.club_document(p.club_id) order by p.name,p.club_id) from page p),'[]'::jsonb)) into result;
  return result;
end;
$$;

-- The definer functions below are the only manager write surface. No caller-supplied ownership.
create function public.save_club(p_club_id bigint, p_data jsonb) returns bigint
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); mid bigint; cid bigint; campus bigint;
  item jsonb; loc bigint; category_ids bigint[];
begin
  if uid is null then raise exception 'Sign in required' using errcode='42501'; end if;
  if p_data is null or jsonb_typeof(p_data)<>'object' or length(trim(coalesce(p_data->>'name',''))) not between 1 and 120
    or length(coalesce(p_data->>'description',''))>5000 or coalesce(p_data->>'status','') not in ('active','inactive','pending') then raise exception 'Invalid club'; end if;
  if jsonb_typeof(p_data->'categories') is distinct from 'array' or jsonb_typeof(p_data->'meetings') is distinct from 'array' or jsonb_typeof(p_data->'links') is distinct from 'array' then raise exception 'Invalid club details'; end if;
  if jsonb_array_length(p_data->'categories')>30 or jsonb_array_length(p_data->'meetings')>20 or jsonb_array_length(p_data->'links')>10 then raise exception 'Too many details'; end if;
  campus := (p_data->>'university_id')::bigint;
  if not exists(select 1 from public.university where university_id=campus) then raise exception 'Invalid campus'; end if;
  if p_club_id is not null then
    -- Lock parent first: concurrent edits replace the complete aggregate atomically.
    perform 1 from public.club where club_id=p_club_id for update;
    if not exists(select 1 from public.club_manager cm join public.manager m using(manager_id) where cm.club_id=p_club_id and m.auth_user_id=uid) then raise exception 'Club access denied' using errcode='42501'; end if;
    update public.club set name=trim(p_data->>'name'), description=coalesce(p_data->>'description',''), status=p_data->>'status', university_id=campus where club_id=p_club_id;
    cid := p_club_id;
  else
    insert into public.manager(name,email,auth_user_id)
      select split_part(u.email,'@',1),u.email,uid from auth.users u where u.id=uid and u.email is not null
      on conflict(auth_user_id) do nothing;
    select manager_id into mid from public.manager where auth_user_id=uid;
    if mid is null then raise exception 'An email account is required'; end if;
    insert into public.club(university_id,name,description,status) values(campus,trim(p_data->>'name'),coalesce(p_data->>'description',''),p_data->>'status') returning club_id into cid;
    insert into public.club_manager(manager_id,club_id,role) values(mid,cid,'owner');
  end if;
  select coalesce(array_agg(distinct v::bigint),'{}'::bigint[]) into category_ids from jsonb_array_elements_text(p_data->'categories') v;
  if exists(select 1 from unnest(category_ids) id where not exists(select 1 from public.category c where c.category_id=id)) then raise exception 'Invalid interest'; end if;
  delete from public.club_category where club_id=cid;
  insert into public.club_category select cid,unnest(category_ids);
  delete from public.meeting where club_id=cid;
  for item in select value from jsonb_array_elements(p_data->'meetings') loop
    if (item->>'day_of_week') !~ '^[0-6]$' or coalesce(item->>'start_time','') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
      or (coalesce(item->>'end_time','')<>'' and ((item->>'end_time') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' or (item->>'end_time') <= (item->>'start_time')))
      or length(coalesce(item->>'building',''))>120 or length(coalesce(item->>'room',''))>80 then raise exception 'Invalid meeting'; end if;
    loc := null;
    if trim(coalesce(item->>'building',''))<>'' then
      insert into public.location(university_id,building,room) values(campus,trim(item->>'building'),coalesce(trim(item->>'room'),''))
        on conflict(university_id,building,room) do update set building=excluded.building returning location_id into loc;
    end if;
    insert into public.meeting(club_id,location_id,day_of_week,start_time,end_time) values(cid,loc,(item->>'day_of_week')::smallint,(item->>'start_time')::time,nullif(item->>'end_time','')::time);
  end loop;
  delete from public.club_link where club_id=cid;
  for item in select value from jsonb_array_elements(p_data->'links') loop
    insert into public.club_link(club_id,link_type,url) values(cid,trim(item->>'link_type'),item->>'url');
  end loop;
  return cid;
end;
$$;

create function public.delete_club(p_club_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in required' using errcode='42501'; end if;
  perform 1 from public.club where club_id=p_club_id for update;
  if not exists(select 1 from public.club_manager cm join public.manager m using(manager_id) where cm.club_id=p_club_id and m.auth_user_id=auth.uid()) then raise exception 'Club access denied' using errcode='42501'; end if;
  delete from public.club where club_id=p_club_id;
end;
$$;

revoke all on function public.find_universities(text), public.club_document(bigint), public.search_clubs(bigint,text,bigint[],jsonb,integer) from public;
grant execute on function public.find_universities(text), public.club_document(bigint), public.search_clubs(bigint,text,bigint[],jsonb,integer) to anon, authenticated;
revoke all on function public.save_club(bigint,jsonb), public.delete_club(bigint) from public, anon;
grant execute on function public.save_club(bigint,jsonb), public.delete_club(bigint) to authenticated;
revoke all on all functions in schema private from public, anon, authenticated;
