-- Searchable tags; existing category IDs and club_category rows are retained.
create function public.normalize_tag_name(p_name text) returns text
language sql immutable strict parallel safe set search_path='' as $$
  select lower(btrim(regexp_replace(normalize(p_name,NFKC),'[[:space:]]+',' ','g')));
$$;
revoke all on function public.normalize_tag_name(text) from public;
grant execute on function public.normalize_tag_name(text) to anon,authenticated;

alter table public.category
  add column tag_origin text not null default 'legacy' check(tag_origin in ('official','custom','legacy')),
  add column tag_status text not null default 'deprecated' check(tag_status in ('active','deprecated')),
  add column origin_club_id bigint,
  add column created_at timestamptz not null default now(),
  add column normalized_name text generated always as (public.normalize_tag_name(category_name)) stored,
  add column search_aliases text[] not null default '{}',
  add column canonical_category_id bigint references public.category(category_id) on delete restrict,
  add constraint custom_tag_origin check(tag_origin<>'custom' or (origin_club_id is not null and origin_club_id>0));
comment on column public.category.origin_club_id is 'Immutable historical club ID; intentionally retained after origin club deletion. Hidden from client table grants.';
-- Abort safely if pre-existing duplicates need a separately reviewed reconciliation.
create unique index category_normalized_name_key on public.category(normalized_name);
create index category_origin_status_idx on public.category(tag_origin,tag_status);
create index category_canonical_idx on public.category(canonical_category_id);

-- Exact 70-tag library from the feature request. Old rows are never deleted.
insert into public.category_type(type_name) values('Technology & Computing') on conflict do nothing;
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Artificial Intelligence','official','active' from public.category_type where type_name='Technology & Computing'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Computer Science','official','active' from public.category_type where type_name='Technology & Computing'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Software Development','official','active' from public.category_type where type_name='Technology & Computing'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Data Science','official','active' from public.category_type where type_name='Technology & Computing'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Cybersecurity','official','active' from public.category_type where type_name='Technology & Computing'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Robotics','official','active' from public.category_type where type_name='Technology & Computing'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Web Development','official','active' from public.category_type where type_name='Technology & Computing'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Game Development','official','active' from public.category_type where type_name='Technology & Computing'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'UI/UX Design','official','active' from public.category_type where type_name='Technology & Computing'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Open Source','official','active' from public.category_type where type_name='Technology & Computing'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category_type(type_name) values('STEM & Research') on conflict do nothing;
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Engineering','official','active' from public.category_type where type_name='STEM & Research'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Mathematics','official','active' from public.category_type where type_name='STEM & Research'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Biology','official','active' from public.category_type where type_name='STEM & Research'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Chemistry','official','active' from public.category_type where type_name='STEM & Research'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Physics','official','active' from public.category_type where type_name='STEM & Research'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Astronomy','official','active' from public.category_type where type_name='STEM & Research'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Scientific Research','official','active' from public.category_type where type_name='STEM & Research'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Medicine & Healthcare','official','active' from public.category_type where type_name='STEM & Research'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category_type(type_name) values('Business & Careers') on conflict do nothing;
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Entrepreneurship','official','active' from public.category_type where type_name='Business & Careers'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Finance','official','active' from public.category_type where type_name='Business & Careers'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Consulting','official','active' from public.category_type where type_name='Business & Careers'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Marketing','official','active' from public.category_type where type_name='Business & Careers'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Product Management','official','active' from public.category_type where type_name='Business & Careers'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Career Development','official','active' from public.category_type where type_name='Business & Careers'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Professional Networking','official','active' from public.category_type where type_name='Business & Careers'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Economics','official','active' from public.category_type where type_name='Business & Careers'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category_type(type_name) values('Arts & Media') on conflict do nothing;
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Visual Arts','official','active' from public.category_type where type_name='Arts & Media'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Graphic Design','official','active' from public.category_type where type_name='Arts & Media'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Photography','official','active' from public.category_type where type_name='Arts & Media'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Filmmaking','official','active' from public.category_type where type_name='Arts & Media'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Music','official','active' from public.category_type where type_name='Arts & Media'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Music Production','official','active' from public.category_type where type_name='Arts & Media'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Dance','official','active' from public.category_type where type_name='Arts & Media'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Theater','official','active' from public.category_type where type_name='Arts & Media'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Creative Writing','official','active' from public.category_type where type_name='Arts & Media'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category_type(type_name) values('Sports & Wellness') on conflict do nothing;
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Basketball','official','active' from public.category_type where type_name='Sports & Wellness'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Soccer','official','active' from public.category_type where type_name='Sports & Wellness'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Volleyball','official','active' from public.category_type where type_name='Sports & Wellness'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Tennis','official','active' from public.category_type where type_name='Sports & Wellness'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Running','official','active' from public.category_type where type_name='Sports & Wellness'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Hiking','official','active' from public.category_type where type_name='Sports & Wellness'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Fitness','official','active' from public.category_type where type_name='Sports & Wellness'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Martial Arts','official','active' from public.category_type where type_name='Sports & Wellness'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Mental Health & Wellness','official','active' from public.category_type where type_name='Sports & Wellness'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category_type(type_name) values('Community & Causes') on conflict do nothing;
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Volunteering','official','active' from public.category_type where type_name='Community & Causes'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Sustainability','official','active' from public.category_type where type_name='Community & Causes'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Student Government','official','active' from public.category_type where type_name='Community & Causes'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Social Justice','official','active' from public.category_type where type_name='Community & Causes'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Civic Engagement','official','active' from public.category_type where type_name='Community & Causes'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Animal Welfare','official','active' from public.category_type where type_name='Community & Causes'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Food Security','official','active' from public.category_type where type_name='Community & Causes'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Disability Advocacy','official','active' from public.category_type where type_name='Community & Causes'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Peer Mentorship','official','active' from public.category_type where type_name='Community & Causes'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category_type(type_name) values('Culture & Identity') on conflict do nothing;
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'International Students','official','active' from public.category_type where type_name='Culture & Identity'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Cultural Communities','official','active' from public.category_type where type_name='Culture & Identity'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'First Generation Students','official','active' from public.category_type where type_name='Culture & Identity'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Women in STEM','official','active' from public.category_type where type_name='Culture & Identity'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'LGBTQ+ Community','official','active' from public.category_type where type_name='Culture & Identity'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Faith & Spirituality','official','active' from public.category_type where type_name='Culture & Identity'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Language Exchange','official','active' from public.category_type where type_name='Culture & Identity'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Cultural Exchange','official','active' from public.category_type where type_name='Culture & Identity'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category_type(type_name) values('Hobbies & Social') on conflict do nothing;
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Anime & Manga','official','active' from public.category_type where type_name='Hobbies & Social'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Board Games','official','active' from public.category_type where type_name='Hobbies & Social'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Chess','official','active' from public.category_type where type_name='Hobbies & Social'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Video Games','official','active' from public.category_type where type_name='Hobbies & Social'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Esports','official','active' from public.category_type where type_name='Hobbies & Social'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Tabletop RPGs','official','active' from public.category_type where type_name='Hobbies & Social'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Cooking & Baking','official','active' from public.category_type where type_name='Hobbies & Social'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Reading & Books','official','active' from public.category_type where type_name='Hobbies & Social'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
insert into public.category(type_id,category_name,tag_origin,tag_status)
select type_id,'Travel & Exploration','official','active' from public.category_type where type_name='Hobbies & Social'
on conflict(normalized_name) do update set type_id=excluded.type_id,category_name=excluded.category_name,tag_origin='official',tag_status='active';
update public.category set search_aliases=array_append(search_aliases,public.normalize_tag_name('Coding')) where normalized_name=public.normalize_tag_name('Software Development');
update public.category l set canonical_category_id=c.category_id from public.category c where l.tag_origin='legacy' and l.normalized_name=public.normalize_tag_name('Coding') and c.normalized_name=public.normalize_tag_name('Software Development');
update public.category set search_aliases=array_append(search_aliases,public.normalize_tag_name('Programming')) where normalized_name=public.normalize_tag_name('Software Development');
update public.category l set canonical_category_id=c.category_id from public.category c where l.tag_origin='legacy' and l.normalized_name=public.normalize_tag_name('Programming') and c.normalized_name=public.normalize_tag_name('Software Development');
update public.category set search_aliases=array_append(search_aliases,public.normalize_tag_name('Software Engineering')) where normalized_name=public.normalize_tag_name('Software Development');
update public.category l set canonical_category_id=c.category_id from public.category c where l.tag_origin='legacy' and l.normalized_name=public.normalize_tag_name('Software Engineering') and c.normalized_name=public.normalize_tag_name('Software Development');
update public.category set search_aliases=array_append(search_aliases,public.normalize_tag_name('AI')) where normalized_name=public.normalize_tag_name('Artificial Intelligence');
update public.category l set canonical_category_id=c.category_id from public.category c where l.tag_origin='legacy' and l.normalized_name=public.normalize_tag_name('AI') and c.normalized_name=public.normalize_tag_name('Artificial Intelligence');
update public.category set search_aliases=array_append(search_aliases,public.normalize_tag_name('Networking')) where normalized_name=public.normalize_tag_name('Professional Networking');
update public.category l set canonical_category_id=c.category_id from public.category c where l.tag_origin='legacy' and l.normalized_name=public.normalize_tag_name('Networking') and c.normalized_name=public.normalize_tag_name('Professional Networking');
update public.category set search_aliases=array_append(search_aliases,public.normalize_tag_name('Research')) where normalized_name=public.normalize_tag_name('Scientific Research');
update public.category l set canonical_category_id=c.category_id from public.category c where l.tag_origin='legacy' and l.normalized_name=public.normalize_tag_name('Research') and c.normalized_name=public.normalize_tag_name('Scientific Research');
update public.category set search_aliases=array_append(search_aliases,public.normalize_tag_name('Health and Medicine')) where normalized_name=public.normalize_tag_name('Medicine & Healthcare');
update public.category l set canonical_category_id=c.category_id from public.category c where l.tag_origin='legacy' and l.normalized_name=public.normalize_tag_name('Health and Medicine') and c.normalized_name=public.normalize_tag_name('Medicine & Healthcare');
update public.category set search_aliases=array_append(search_aliases,public.normalize_tag_name('Film')) where normalized_name=public.normalize_tag_name('Filmmaking');
update public.category l set canonical_category_id=c.category_id from public.category c where l.tag_origin='legacy' and l.normalized_name=public.normalize_tag_name('Film') and c.normalized_name=public.normalize_tag_name('Filmmaking');
update public.category set search_aliases=array_append(search_aliases,public.normalize_tag_name('Art and Design')) where normalized_name=public.normalize_tag_name('Visual Arts');
update public.category l set canonical_category_id=c.category_id from public.category c where l.tag_origin='legacy' and l.normalized_name=public.normalize_tag_name('Art and Design') and c.normalized_name=public.normalize_tag_name('Visual Arts');
update public.category set search_aliases=array_append(search_aliases,public.normalize_tag_name('Mental Health')) where normalized_name=public.normalize_tag_name('Mental Health & Wellness');
update public.category l set canonical_category_id=c.category_id from public.category c where l.tag_origin='legacy' and l.normalized_name=public.normalize_tag_name('Mental Health') and c.normalized_name=public.normalize_tag_name('Mental Health & Wellness');
update public.category set search_aliases=array_append(search_aliases,public.normalize_tag_name('Community Service')) where normalized_name=public.normalize_tag_name('Volunteering');
update public.category l set canonical_category_id=c.category_id from public.category c where l.tag_origin='legacy' and l.normalized_name=public.normalize_tag_name('Community Service') and c.normalized_name=public.normalize_tag_name('Volunteering');
update public.category set search_aliases=array_append(search_aliases,public.normalize_tag_name('Environmental Action')) where normalized_name=public.normalize_tag_name('Sustainability');
update public.category l set canonical_category_id=c.category_id from public.category c where l.tag_origin='legacy' and l.normalized_name=public.normalize_tag_name('Environmental Action') and c.normalized_name=public.normalize_tag_name('Sustainability');
update public.category set search_aliases=array_append(search_aliases,public.normalize_tag_name('Mentorship')) where normalized_name=public.normalize_tag_name('Peer Mentorship');
update public.category l set canonical_category_id=c.category_id from public.category c where l.tag_origin='legacy' and l.normalized_name=public.normalize_tag_name('Mentorship') and c.normalized_name=public.normalize_tag_name('Peer Mentorship');
update public.category set search_aliases=array_append(search_aliases,public.normalize_tag_name('Cultural Organizations')) where normalized_name=public.normalize_tag_name('Cultural Communities');
update public.category l set canonical_category_id=c.category_id from public.category c where l.tag_origin='legacy' and l.normalized_name=public.normalize_tag_name('Cultural Organizations') and c.normalized_name=public.normalize_tag_name('Cultural Communities');
update public.category set search_aliases=array_append(search_aliases,public.normalize_tag_name('First-Generation Students')) where normalized_name=public.normalize_tag_name('First Generation Students');
update public.category l set canonical_category_id=c.category_id from public.category c where l.tag_origin='legacy' and l.normalized_name=public.normalize_tag_name('First-Generation Students') and c.normalized_name=public.normalize_tag_name('First Generation Students');
update public.category set search_aliases=array_append(search_aliases,public.normalize_tag_name('LGBTQ+ Communities')) where normalized_name=public.normalize_tag_name('LGBTQ+ Community');
update public.category l set canonical_category_id=c.category_id from public.category c where l.tag_origin='legacy' and l.normalized_name=public.normalize_tag_name('LGBTQ+ Communities') and c.normalized_name=public.normalize_tag_name('LGBTQ+ Community');
update public.category set search_aliases=array_append(search_aliases,public.normalize_tag_name('Faith and Spirituality')) where normalized_name=public.normalize_tag_name('Faith & Spirituality');
update public.category l set canonical_category_id=c.category_id from public.category c where l.tag_origin='legacy' and l.normalized_name=public.normalize_tag_name('Faith and Spirituality') and c.normalized_name=public.normalize_tag_name('Faith & Spirituality');
update public.category set search_aliases=array_append(search_aliases,public.normalize_tag_name('Anime and Manga')) where normalized_name=public.normalize_tag_name('Anime & Manga');
update public.category l set canonical_category_id=c.category_id from public.category c where l.tag_origin='legacy' and l.normalized_name=public.normalize_tag_name('Anime and Manga') and c.normalized_name=public.normalize_tag_name('Anime & Manga');
update public.category set search_aliases=array_append(search_aliases,public.normalize_tag_name('Gaming')) where normalized_name=public.normalize_tag_name('Video Games');
update public.category l set canonical_category_id=c.category_id from public.category c where l.tag_origin='legacy' and l.normalized_name=public.normalize_tag_name('Gaming') and c.normalized_name=public.normalize_tag_name('Video Games');
update public.category set search_aliases=array_append(search_aliases,public.normalize_tag_name('Cooking')) where normalized_name=public.normalize_tag_name('Cooking & Baking');
update public.category l set canonical_category_id=c.category_id from public.category c where l.tag_origin='legacy' and l.normalized_name=public.normalize_tag_name('Cooking') and c.normalized_name=public.normalize_tag_name('Cooking & Baking');
update public.category set search_aliases=array_append(search_aliases,public.normalize_tag_name('Baking')) where normalized_name=public.normalize_tag_name('Cooking & Baking');
update public.category l set canonical_category_id=c.category_id from public.category c where l.tag_origin='legacy' and l.normalized_name=public.normalize_tag_name('Baking') and c.normalized_name=public.normalize_tag_name('Cooking & Baking');
update public.category set search_aliases=array_append(search_aliases,public.normalize_tag_name('Books')) where normalized_name=public.normalize_tag_name('Reading & Books');
update public.category l set canonical_category_id=c.category_id from public.category c where l.tag_origin='legacy' and l.normalized_name=public.normalize_tag_name('Books') and c.normalized_name=public.normalize_tag_name('Reading & Books');
update public.category set search_aliases=array_append(search_aliases,public.normalize_tag_name('Travel')) where normalized_name=public.normalize_tag_name('Travel & Exploration');
update public.category l set canonical_category_id=c.category_id from public.category c where l.tag_origin='legacy' and l.normalized_name=public.normalize_tag_name('Travel') and c.normalized_name=public.normalize_tag_name('Travel & Exploration');

insert into public.category_type(type_name) values('Club-created') on conflict do nothing;
-- Keep origin IDs private even when the tag itself is globally reusable.
revoke select on public.category from anon,authenticated;
grant select(category_id,type_id,category_name,tag_origin,tag_status,created_at,normalized_name,search_aliases,canonical_category_id) on public.category to anon,authenticated;

create function public.tag_catalog(p_ids bigint[] default null,p_origin text default null)
returns table(category_id bigint,category_name text,type_id bigint,type_name text,tag_origin text,tag_status text,normalized_name text,search_aliases text[],canonical_category_id bigint,origin_club_name text)
language sql stable security definer set search_path='' as $$
  select c.category_id,c.category_name,c.type_id,t.type_name,c.tag_origin,c.tag_status,c.normalized_name,c.search_aliases,c.canonical_category_id,
    case when c.tag_origin='custom' and o.status='active' then o.name else null end
  from public.category c join public.category_type t using(type_id)
  left join public.club o on o.club_id=c.origin_club_id and o.status='active'
  where (p_ids is null and c.tag_status='active' or p_ids is not null and cardinality(p_ids)<=256 and c.category_id=any(p_ids))
    and (p_origin is null or c.tag_origin=p_origin)
  order by c.category_name,c.category_id;
$$;

create function public.search_tags(p_query text default '',p_type_id bigint default null,p_limit integer default 8)
returns jsonb language sql stable security definer set search_path='' as $$
  with eligible as (
    select c.category_id from public.category c where length(coalesce(p_query,''))<=120
      and (p_type_id is null or public.normalize_tag_name(p_query)<>'' or c.type_id=p_type_id)
      and ((public.normalize_tag_name(p_query)='' and c.tag_origin='official' and c.tag_status='active')
        or (public.normalize_tag_name(p_query)<>'' and (
          c.tag_status='active' and (strpos(c.normalized_name,public.normalize_tag_name(p_query))>0
            or exists(select 1 from unnest(c.search_aliases) a where strpos(a,public.normalize_tag_name(p_query))>0))
          or c.tag_origin='legacy' and c.canonical_category_id is null and c.normalized_name=public.normalize_tag_name(p_query)
        )))
    order by (c.normalized_name=public.normalize_tag_name(p_query)) desc,(c.tag_origin='official') desc,c.category_name,c.category_id limit 256
  ), results as (
    select t.*, (t.normalized_name=public.normalize_tag_name(p_query) or public.normalize_tag_name(p_query)=any(t.search_aliases)) as exact_match
    from public.tag_catalog(array(select e.category_id from eligible e)) t
    order by exact_match desc,(t.tag_origin='official') desc,
      case when public.normalize_tag_name(p_query)='' then array_position(array['Computer Science','Volunteering','Music','Fitness','Board Games','Entrepreneurship','International Students','Engineering'],t.category_name) end nulls last,
      t.category_name,t.category_id limit greatest(1,least(coalesce(p_limit,8),12))
  ) select jsonb_build_object('tags',coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb)) from results r;
$$;

create function private.validate_custom_tag(p_name text) returns text
language plpgsql immutable set search_path='' as $$
declare cleaned text:=btrim(regexp_replace(normalize(p_name,NFKC),'[[:space:]]+',' ','g'));
begin
  if cleaned is null or char_length(cleaned) not between 2 and 40 then raise exception 'Custom tags need 2–40 characters'; end if;
  if cleaned !~ '^[[:alnum:]][[:alnum:] &+/#().''’_-]*$' then raise exception 'Malformed custom tag name'; end if;
  if lower(cleaned) ~ '(^|[^[:alnum:]])(fuck|shit|cunt|nigger|faggot)([^[:alnum:]]|$)' then raise exception 'Choose an appropriate tag name'; end if;
  return cleaned;
end;
$$;

create function private.check_club_tags(p_id bigint) returns void
language plpgsql security definer set search_path='' as $$
declare total integer; customs integer; officials integer; state text;
begin
  select status into state from public.club where club_id=p_id for update;
  if not found then return; end if;
  select count(*),count(*) filter(where c.tag_origin='custom'),count(*) filter(where c.tag_origin='official' and c.tag_status='active')
    into total,customs,officials from public.club_category cc join public.category c using(category_id) where cc.club_id=p_id;
  if total>8 then raise exception 'Choose at most 8 tags'; end if;
  if customs>3 then raise exception 'Choose at most 3 club-created tags'; end if;
  if state='active' and officials<1 then raise exception 'Active clubs need at least one official Huddle tag'; end if;
end;
$$;
create function private.enforce_club_tags() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if tg_op='DELETE' then perform private.check_club_tags(old.club_id);
  else perform private.check_club_tags(new.club_id); end if;
  return null;
end;
$$;
create constraint trigger club_tag_limits after insert or update or delete on public.club_category deferrable initially deferred for each row execute function private.enforce_club_tags();
create constraint trigger published_club_tags after insert or update on public.club deferrable initially deferred for each row execute function private.enforce_club_tags();

-- Retain the existing, reviewed CRUD/ownership implementation behind the new guard.
alter function public.save_club(bigint,jsonb) set schema private;
alter function private.save_club(bigint,jsonb) rename to save_club_base;
revoke all on function private.save_club_base(bigint,jsonb) from public,anon,authenticated;
create function public.save_club(p_club_id bigint,p_data jsonb) returns bigint
language plpgsql security definer set search_path='' as $$
declare cid bigint; ids bigint[]; item text; cleaned text; tid bigint; canonical bigint;
  drafts jsonb:=coalesce(p_data->'custom_tags','[]'::jsonb);
begin
  if auth.uid() is null then raise exception 'Sign in required' using errcode='42501'; end if;
  if p_club_id is not null then
    perform 1 from public.club where club_id=p_club_id for update;
    if not exists(select 1 from public.club_manager cm join public.manager m using(manager_id) where cm.club_id=p_club_id and m.auth_user_id=auth.uid()) then raise exception 'Club access denied' using errcode='42501'; end if;
  end if;
  if jsonb_typeof(p_data->'categories') is distinct from 'array' or jsonb_typeof(drafts) is distinct from 'array' then raise exception 'Invalid tags'; end if;
  if jsonb_array_length(p_data->'categories')>8 or jsonb_array_length(drafts)>3 then raise exception 'Too many tags'; end if;
  select coalesce(array_agg(distinct v::bigint),'{}'::bigint[]) into ids from jsonb_array_elements_text(p_data->'categories') v;
  if exists(select 1 from unnest(ids) id where not exists(select 1 from public.category c where c.category_id=id and (c.tag_status='active' or c.tag_origin='legacy' or exists(select 1 from public.club_category cc where cc.club_id=p_club_id and cc.category_id=c.category_id)))) then raise exception 'Invalid or retired tag'; end if;
  cid:=private.save_club_base(p_club_id,p_data);
  for item in select value from jsonb_array_elements_text(drafts) loop
    cleaned:=private.validate_custom_tag(item);
    -- Known canonical names/aliases win; a comparable official tag is never recreated.
    select c.category_id into tid from public.category c where c.tag_status='active'
      and (c.normalized_name=public.normalize_tag_name(cleaned) or public.normalize_tag_name(cleaned)=any(c.search_aliases))
      order by (c.tag_origin='official') desc,c.category_id limit 1;
    if tid is null then
      select coalesce(c.canonical_category_id,c.category_id) into tid from public.category c where c.normalized_name=public.normalize_tag_name(cleaned);
    end if;
    if tid is null then
      insert into public.category(type_id,category_name,tag_origin,tag_status,origin_club_id)
        select type_id,cleaned,'custom','active',cid from public.category_type where type_name='Club-created'
        on conflict(normalized_name) do nothing returning category_id into tid;
      if tid is null then select category_id into tid from public.category where normalized_name=public.normalize_tag_name(cleaned); end if;
    end if;
    insert into public.club_category(club_id,category_id) values(cid,tid) on conflict do nothing;
  end loop;
  perform private.check_club_tags(cid);
  return cid;
end;
$$;
revoke all on function public.save_club(bigint,jsonb) from public,anon;
grant execute on function public.save_club(bigint,jsonb) to authenticated;
revoke all on function public.tag_catalog(bigint[],text),public.search_tags(text,bigint,integer) from public;
grant execute on function public.tag_catalog(bigint[],text),public.search_tags(text,bigint,integer) to anon,authenticated;
revoke all on all functions in schema private from public,anon,authenticated;

create or replace function public.club_document(p_club_id bigint) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select to_jsonb(c) || jsonb_build_object(
    'university', (select to_jsonb(u) from public.university u where u.university_id=c.university_id),
    'categories', coalesce((select jsonb_agg(to_jsonb(t) order by t.category_name) from public.tag_catalog(array(select cc.category_id from public.club_category cc where cc.club_id=c.club_id)) t),'[]'::jsonb),
    'meetings', coalesce((select jsonb_agg(jsonb_build_object('day_of_week',m.day_of_week,'start_time',m.start_time,'end_time',m.end_time,'building',l.building,'room',l.room) order by m.day_of_week,m.start_time,m.meeting_id)
      from public.meeting m left join public.location l using(location_id) where m.club_id=c.club_id),'[]'::jsonb),
    'links', coalesce((select jsonb_agg(jsonb_build_object('link_type',l.link_type,'url',l.url) order by l.link_id) from public.club_link l where l.club_id=c.club_id),'[]'::jsonb)
  ) from public.club c where c.club_id=p_club_id;
$$;

create or replace function public.search_clubs(p_university_id bigint, p_query text default '', p_categories bigint[] default '{}', p_slots jsonb default '[]', p_page integer default 1)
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
      and (p_query='' or strpos(lower(c.name || ' ' || c.description),lower(p_query))>0 or exists(select 1 from public.club_category cc join public.category tag using(category_id) left join public.category canonical on canonical.category_id=tag.canonical_category_id where cc.club_id=c.club_id and (strpos(tag.normalized_name,public.normalize_tag_name(p_query))>0 or strpos(canonical.normalized_name,public.normalize_tag_name(p_query))>0 or exists(select 1 from unnest(tag.search_aliases || coalesce(canonical.search_aliases,'{}'::text[])) a where strpos(a,public.normalize_tag_name(p_query))>0))))
      and (cardinality(p_categories)=0 or exists(select 1 from public.club_category cc where cc.club_id=c.club_id and  (cc.category_id=any(p_categories) or exists(select 1 from public.category legacy where legacy.category_id=cc.category_id and legacy.canonical_category_id=any(p_categories)))))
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

