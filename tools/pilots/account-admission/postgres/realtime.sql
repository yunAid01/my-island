-- DRAFT ONLY. Install after schema.sql and lease.sql in an isolated preview,
-- not as a live migration. A private transport stays disabled even when the
-- account/world roster itself has been provisioned.
create table island_account_draft.realtime_gate (
 singleton boolean primary key default true check(singleton),
 enabled boolean not null default false
);
insert into island_account_draft.realtime_gate default values;
create table island_account_draft.realtime_grants (
 account_id uuid primary key,
 world_id text not null,
 seat smallint not null,
 nonce uuid not null unique,
 generation bigint not null check(generation between 1 and 9007199254740991),
 topic_id uuid not null unique,
 expires_epoch bigint not null check(expires_epoch between 1 and 9007199254740991),
 foreign key(world_id,account_id,seat) references island_account_draft.memberships(world_id,account_id,seat),
 foreign key(nonce,account_id,world_id) references island_account_draft.sessions(nonce,account_id,world_id)
);
alter table island_account_draft.realtime_gate enable row level security;
alter table island_account_draft.realtime_grants enable row level security;
revoke all on island_account_draft.realtime_gate,island_account_draft.realtime_grants from public,anon,authenticated,service_role;
-- No FK to the active lease: a revoked/expired lease must leave its last grant
-- until JWT expiry + skew quarantine. Active view filters that grant instantly
-- for fresh DB checks without claiming that Realtime's cached RLS is refreshed.
create view island_account_draft.realtime_active as
 select g.*, 'island-member-v2:preview:'||g.world_id||':'||g.seat||':'||g.generation||':'||g.topic_id as topic
 from island_account_draft.realtime_grants g
 join island_account_draft.leases l using(account_id,world_id,seat,nonce,generation)
 join island_account_draft.accounts a using(account_id)
 join island_account_draft.sessions s using(nonce,account_id,world_id)
 join island_account_draft.memberships m using(world_id,account_id,seat)
 join island_account_draft.worlds w using(world_id)
 join island_account_draft.realtime_gate gate on gate.singleton and gate.enabled
 where a.enabled and m.enabled and w.enabled and a.generation=g.generation and not s.revoked
   and l.until_at>clock_timestamp() and s.expires_at>clock_timestamp()
   and g.expires_epoch>extract(epoch from clock_timestamp());
revoke all on island_account_draft.realtime_active from public,anon,authenticated,service_role;

-- Only the trusted backend may call this after verifying an account session.
-- Server signs ONLY returned claims, with the actual project Realtime JWT key.
-- No credential, signing secret or private session nonce enters the manifest.
create function public.island_account_rt_grant_draft(p_nonce uuid,p_generation bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s island_account_draft.sessions%rowtype;l island_account_draft.leases%rowtype;old island_account_draft.realtime_grants%rowtype;
 t bigint;deadline bigint;ticket uuid;writer text;peers jsonb;
begin
 if not exists(select 1 from island_account_draft.realtime_gate where singleton and enabled) then raise insufficient_privilege;end if;
 s:=island_account_draft.active_session(p_nonce); -- existing per-account lock
 select * into l from island_account_draft.leases where account_id=s.account_id and nonce=s.nonce for share;
 if not found or p_generation is null or l.generation<>p_generation then raise insufficient_privilege;end if;
 select * into old from island_account_draft.realtime_grants where account_id=s.account_id for update;
 t:=floor(extract(epoch from clock_timestamp()))::bigint;
 if old.topic_id is not null and (old.nonce<>s.nonce or old.generation<>l.generation or old.world_id<>s.world_id) and old.expires_epoch+2>t then
  return jsonb_build_object('ok',false,'waitUntilEpoch',old.expires_epoch+2);
 end if;
 deadline:=floor(extract(epoch from least(s.expires_at,l.until_at,clock_timestamp()+interval '20 seconds')))::bigint;
 if deadline<t+5 then return '{"ok":false,"renewLease":true}'::jsonb;end if;
 -- Never extend a ticket beyond this lease; old-generation topic IDs are never
 -- reused. A repeated claim in the same lease can renew the same topic.
 ticket:=case when old.nonce=s.nonce and old.generation=l.generation and old.world_id=s.world_id and old.expires_epoch>t then old.topic_id else gen_random_uuid() end;
 insert into island_account_draft.realtime_grants values(s.account_id,s.world_id,l.seat,s.nonce,l.generation,ticket,deadline)
 on conflict(account_id) do update set world_id=excluded.world_id,seat=excluded.seat,nonce=excluded.nonce,generation=excluded.generation,
 topic_id=excluded.topic_id,expires_epoch=excluded.expires_epoch;
 select topic into writer from island_account_draft.realtime_active where account_id=s.account_id;
 if writer is null then raise insufficient_privilege;end if;
 select coalesce(jsonb_agg(jsonb_build_object('topic',r.topic,'seat',r.seat,'generation',r.generation,'expires',r.expires_epoch) order by r.seat),'[]'::jsonb)
 into peers from island_account_draft.realtime_active r where r.world_id=s.world_id;
 return jsonb_build_object('ok',true,'writeTopic',writer,'peers',peers,'claims',jsonb_build_object(
 'sub',s.account_id::text,'role','authenticated','aud','authenticated','island_rt_version','2','island_rt_env','preview',
 'island_rt_world',s.world_id,'island_rt_seat',l.seat,'island_rt_generation',l.generation,'island_rt_ticket',ticket::text,'exp',deadline));
end;
$$;
revoke all on function public.island_account_rt_grant_draft(uuid,bigint) from public,anon,authenticated,service_role;
grant execute on function public.island_account_rt_grant_draft(uuid,bigint) to service_role;

-- Supabase's verified JWT and channel topic, NOT any client broadcast payload,
-- identify the canonical publisher. Readers can join all same-world current
-- topics but only the corresponding owner gets INSERT on their own topic.
create function public.island_account_rt_allowed_draft(p_write boolean)
returns boolean language sql security definer set search_path='' as $$
 select exists (
  select 1 from island_account_draft.realtime_active viewer
  join island_account_draft.realtime_active target on target.world_id=viewer.world_id
  where auth.jwt()->>'role'='authenticated' and auth.jwt()->>'aud'='authenticated'
   and auth.jwt()->>'island_rt_version'='2' and auth.jwt()->>'island_rt_env'='preview'
   and auth.jwt()->>'sub'=viewer.account_id::text
   and auth.jwt()->>'island_rt_world'=viewer.world_id
   and auth.jwt()->>'island_rt_seat'=viewer.seat::text
   and auth.jwt()->>'island_rt_generation'=viewer.generation::text
   and auth.jwt()->>'island_rt_ticket'=viewer.topic_id::text
   and auth.jwt()->>'exp'=viewer.expires_epoch::text
   and realtime.topic()=target.topic
   and (not p_write or target.account_id=viewer.account_id)
 )
$$;
revoke all on function public.island_account_rt_allowed_draft(boolean) from public,anon,authenticated,service_role;
grant execute on function public.island_account_rt_allowed_draft(boolean) to anon,authenticated;
create policy island_account_rt_draft_read on realtime.messages for select to authenticated
 using(extension='broadcast' and topic=realtime.topic() and (select public.island_account_rt_allowed_draft(false)));
create policy island_account_rt_draft_write on realtime.messages for insert to authenticated
 with check(extension='broadcast' and topic=realtime.topic() and (select public.island_account_rt_allowed_draft(true)));
-- PostgreSQL ORs permissive policies. Protect only the reserved v2 namespace
-- even if another wider Realtime policy exists; leave legacy topics untouched.
create policy island_account_rt_draft_read_guard on realtime.messages as restrictive for select to public
 using(case when coalesce(topic,'') like 'island-member-v2:%' or coalesce(realtime.topic(),'') like 'island-member-v2:%'
 then extension='broadcast' and topic=realtime.topic() and (select public.island_account_rt_allowed_draft(false)) else true end);
create policy island_account_rt_draft_write_guard on realtime.messages as restrictive for insert to public
 with check(case when coalesce(topic,'') like 'island-member-v2:%' or coalesce(realtime.topic(),'') like 'island-member-v2:%'
 then extension='broadcast' and topic=realtime.topic() and (select public.island_account_rt_allowed_draft(true)) else true end);
