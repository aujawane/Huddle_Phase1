-- Pending separate approval: private Storage and owner-authorized logo pointer.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('huddle-club-logos','huddle-club-logos',false,2097152,array['image/webp']);

create policy "Read visible Huddle logos" on storage.objects for select to anon, authenticated
using (bucket_id='huddle-club-logos' and exists (
  select 1 from public.club c where c.club_id::text=split_part(storage.objects.name,'/',1)
    and c.logo_url=storage.objects.name
));
create policy "Managers preview assigned logo uploads" on storage.objects for select to authenticated
using (bucket_id='huddle-club-logos' and exists (
  select 1 from public.club_manager cm join public.manager m using(manager_id)
  where cm.club_id::text=split_part(storage.objects.name,'/',1) and m.auth_user_id=(select auth.uid())
));
create policy "Managers upload assigned club logos" on storage.objects for insert to authenticated
with check (bucket_id='huddle-club-logos' and name ~ '^[0-9]+/[a-f0-9-]+\.webp$'
  and exists(select 1 from public.club_manager cm join public.manager m using(manager_id)
    where cm.club_id::text=split_part(storage.objects.name,'/',1) and m.auth_user_id=(select auth.uid())));
create policy "Managers remove assigned club logos" on storage.objects for delete to authenticated
using (bucket_id='huddle-club-logos' and exists(
  select 1 from public.club_manager cm join public.manager m using(manager_id)
  where cm.club_id::text=split_part(storage.objects.name,'/',1) and m.auth_user_id=(select auth.uid())));

create function public.set_club_logo(p_club_id bigint,p_path text) returns void
language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is null then raise exception 'Sign in required' using errcode='42501'; end if;
  perform 1 from public.club where club_id=p_club_id for update;
  if not exists(select 1 from public.club_manager cm join public.manager m using(manager_id)
    where cm.club_id=p_club_id and m.auth_user_id=auth.uid()) then
    raise exception 'Club access denied' using errcode='42501';
  end if;
  if p_path is not null and (
    split_part(p_path,'/',1)<>p_club_id::text or p_path !~ '^[0-9]+/[a-f0-9-]+\.webp$'
    or not exists(select 1 from storage.objects where bucket_id='huddle-club-logos' and name=p_path)
  ) then raise exception 'Invalid logo object'; end if;
  update public.club set logo_url=p_path where club_id=p_club_id;
end;
$$;
revoke all on function public.set_club_logo(bigint,text) from public,anon;
grant execute on function public.set_club_logo(bigint,text) to authenticated;
