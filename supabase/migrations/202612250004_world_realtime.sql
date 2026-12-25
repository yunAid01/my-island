-- Only NEW private world broadcasts. Do not change global realtime settings or
-- the existing public legacy channels. This policy is for an isolated pilot.
begin;
create function public.island_world_realtime_allowed()
returns boolean language sql stable security definer set search_path='' as $$
 select exists(
  select 1 from island_private.world_leases l
   where l.scope=auth.jwt()->>'world_env'
     and l.world=auth.jwt()->>'world_id'
     and l.seat::text=auth.jwt()->>'world_seat'
     and l.session::text=auth.jwt()->>'sub'
     and l.until_at>now()
     and realtime.topic()='island-world:'||l.scope||':'||l.world
 )
$$;
revoke all on function public.island_world_realtime_allowed() from public,anon,authenticated;
grant execute on function public.island_world_realtime_allowed() to authenticated;
create policy island_world_broadcast_read on realtime.messages
 for select to authenticated using (extension='broadcast' and (select public.island_world_realtime_allowed()));
create policy island_world_broadcast_write on realtime.messages
 for insert to authenticated with check (extension='broadcast' and (select public.island_world_realtime_allowed()));
commit;