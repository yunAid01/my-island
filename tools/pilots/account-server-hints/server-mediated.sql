-- DRAFT ONLY. Install after quota, movement checkpoint, realtime and peer
-- snapshot drafts in isolated preview. Removes browser v2 write permission.
create table island_account_draft.server_hint_gate (
 singleton boolean primary key default true check(singleton), enabled boolean not null default false
);
insert into island_account_draft.server_hint_gate default values;
create table island_account_draft.server_hint_ticket (
 account_id uuid primary key references island_account_draft.accounts(account_id),
 nonce uuid not null, generation bigint not null, sequence bigint not null,
 ticket uuid not null, expires_at timestamptz not null, claimed boolean not null default false,
 last_serial bigint not null default 0
);
alter table island_account_draft.server_hint_gate enable row level security;
alter table island_account_draft.server_hint_ticket enable row level security;
revoke all on island_account_draft.server_hint_gate,island_account_draft.server_hint_ticket from public,anon,authenticated,service_role;

-- Old public/v1 policies remain untouched. Private v2 browser sessions can
-- ONLY read their current same-world channels; even a forged permissive
-- policy cannot restore direct client INSERT in the reserved namespace.
create or replace function public.island_account_rt_allowed_draft(p_write boolean)
returns boolean language sql security definer set search_path='' as $$
 select not p_write and exists (
  select 1 from island_account_draft.realtime_active viewer
  join island_account_draft.realtime_active target on target.world_id=viewer.world_id
  join island_account_draft.server_hint_gate gate on gate.singleton and gate.enabled
  where auth.jwt()->>'role'='authenticated' and auth.jwt()->>'aud'='authenticated'
   and auth.jwt()->>'island_rt_version'='2' and auth.jwt()->>'island_rt_env'='preview'
   and auth.jwt()->>'sub'=viewer.account_id::text and auth.jwt()->>'island_rt_world'=viewer.world_id
   and auth.jwt()->>'island_rt_seat'=viewer.seat::text and auth.jwt()->>'island_rt_generation'=viewer.generation::text
   and auth.jwt()->>'island_rt_ticket'=viewer.topic_id::text and auth.jwt()->>'exp'=viewer.expires_epoch::text
   and realtime.topic()=target.topic
 )
$$;
create policy island_account_server_hint_write_guard on realtime.messages as restrictive for insert to public
 with check(case when coalesce(topic,'') like 'island-member-v2:%' or coalesce(realtime.topic(),'') like 'island-member-v2:%' then false else true end);

-- Combine the existing atomic reservation and actual peer read in one RPC.
-- If projection fails, its subtransaction rolls back, but spent quota stays.
create function public.island_account_quota_peers_draft(p_nonce uuid,p_world text,p_seat smallint,p_generation bigint,p_mode text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare q jsonb; snapshot jsonb;
begin
 if not exists(select 1 from island_account_draft.server_hint_gate where singleton and enabled) then return '{"quota":{"allowed":false,"reason":"closed"},"snapshot":null}'::jsonb;end if;
 q:=public.island_account_quota_reserve_draft(p_nonce,p_world,p_seat,p_generation,'read',p_mode);
 if q->>'allowed'='true' then
  begin snapshot:=public.island_account_peers_draft(p_nonce);exception when others then snapshot:=null;end;
 end if;
 return jsonb_build_object('quota',q,'snapshot',snapshot);
end
$$;

-- Reserve before movement, with a backend-generated exact ticket. Only the
-- newest outstanding ticket per account is retained; a race can lose a hint,
-- never produce a duplicate or invent motion. The next baseline recovers.
create function public.island_account_quota_hint_ticket_draft(p_nonce uuid,p_world text,p_seat smallint,p_generation bigint,p_mode text,p_sequence bigint,p_ticket uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare q jsonb;s island_account_draft.sessions%rowtype;
begin
 if p_ticket is null or p_sequence is null or p_sequence not between 1 and 9007199254740990 then raise invalid_parameter_value;end if;
 if not exists(select 1 from island_account_draft.server_hint_gate where singleton and enabled) then return '{"allowed":false,"reason":"closed"}'::jsonb;end if;
 q:=public.island_account_quota_reserve_draft(p_nonce,p_world,p_seat,p_generation,'move',p_mode);
 if q->>'allowed'<>'true' then return q;end if;
 s:=island_account_draft.active_session(p_nonce);
 insert into island_account_draft.server_hint_ticket values(s.account_id,p_nonce,p_generation,p_sequence,p_ticket,clock_timestamp()+interval '5 seconds',false,0)
 on conflict(account_id) do update set nonce=excluded.nonce,generation=excluded.generation,sequence=excluded.sequence,ticket=excluded.ticket,expires_at=excluded.expires_at,
 claimed=false,last_serial=case when server_hint_ticket.generation=excluded.generation then server_hint_ticket.last_serial else 0 end;
 return q||jsonb_build_object('ticket',p_ticket);
end
$$;

-- Claim REST publication ONCE after actual CAS. The trusted backend never
-- retries ambiguous provider sends. No raw coordinates or account ID leave.
create function public.island_account_hint_sender_draft(p_nonce uuid,p_world text,p_seat smallint,p_generation bigint,p_mode text,p_sequence bigint,p_serial bigint,p_ticket uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s island_account_draft.sessions%rowtype; g record;t island_account_draft.server_hint_ticket%rowtype;
 q island_account_draft.quota_guard%rowtype;at_ms bigint;
begin
 if not exists(select 1 from island_account_draft.server_hint_gate where singleton and enabled) then return null;end if;
 s:=island_account_draft.active_session(p_nonce);
 select * into q from island_account_draft.quota_guard where singleton;
 if not found or q.mode<>p_mode or island_account_draft.quota_state(q,clock_timestamp())<>'ready' then return null;end if;
 select * into t from island_account_draft.server_hint_ticket where account_id=s.account_id for update;
 if not found or t.nonce<>p_nonce or t.generation<>p_generation or t.sequence<>p_sequence or t.ticket<>p_ticket or t.claimed or t.expires_at<=clock_timestamp() or t.last_serial>=p_serial then return null;end if;
 select r.topic,r.expires_epoch,c.state->>'at' as checkpoint_at into g from island_account_draft.realtime_active r
 join island_account_draft.movement_checkpoint c using(account_id,nonce,generation)
 where r.account_id=s.account_id and r.nonce=p_nonce and r.world_id=p_world and r.seat=p_seat and r.generation=p_generation
 and c.revision=p_serial and c.state->>'sequence'=p_sequence::text and c.state->>'last' like 'b:%';
 if not found or g.checkpoint_at is null or g.checkpoint_at !~ '^[0-9]{1,16}$' then return null;end if;
 at_ms:=g.checkpoint_at::bigint;
 if at_ms<floor(extract(epoch from clock_timestamp())*1000)::bigint-2000 or at_ms>floor(extract(epoch from clock_timestamp())*1000)::bigint then return null;end if;
 update island_account_draft.server_hint_ticket set claimed=true,last_serial=p_serial where account_id=s.account_id;
 return jsonb_build_object('topic',g.topic,'expires',g.expires_epoch*1000);
end
$$;
revoke all on function public.island_account_quota_peers_draft(uuid,text,smallint,bigint,text) from public,anon,authenticated,service_role;
revoke all on function public.island_account_quota_hint_ticket_draft(uuid,text,smallint,bigint,text,bigint,uuid) from public,anon,authenticated,service_role;
revoke all on function public.island_account_hint_sender_draft(uuid,text,smallint,bigint,text,bigint,bigint,uuid) from public,anon,authenticated,service_role;
grant execute on function public.island_account_quota_peers_draft(uuid,text,smallint,bigint,text) to service_role;
grant execute on function public.island_account_quota_hint_ticket_draft(uuid,text,smallint,bigint,text,bigint,uuid) to service_role;
grant execute on function public.island_account_hint_sender_draft(uuid,text,smallint,bigint,text,bigint,bigint,uuid) to service_role;
-- Grant/start/other trusted movement reservations also respect explicit gate.
create function public.island_account_server_quota_reserve_draft(p_nonce uuid,p_world text,p_seat smallint,p_generation bigint,p_kind text,p_mode text)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from island_account_draft.server_hint_gate where singleton and enabled) then return '{"allowed":false,"reason":"closed"}'::jsonb;end if;
 return public.island_account_quota_reserve_draft(p_nonce,p_world,p_seat,p_generation,p_kind,p_mode);
end
$$;
revoke all on function public.island_account_server_quota_reserve_draft(uuid,text,smallint,bigint,text,text) from public,anon,authenticated,service_role;
grant execute on function public.island_account_server_quota_reserve_draft(uuid,text,smallint,bigint,text,text) to service_role;
