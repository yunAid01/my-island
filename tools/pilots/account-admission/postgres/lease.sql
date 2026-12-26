-- DRAFT trusted service-only sessions. The server must authenticate a real
-- account BEFORE issuing a new nonce; no endpoint accepts client-selected
-- account or seat. A per-account database row lock serializes all lease ops.
create function island_account_draft.lock_member(p_account uuid,p_world text)
returns smallint language plpgsql security definer set search_path='' as $$
declare s smallint;
begin
 perform 1 from island_account_draft.accounts where account_id=p_account and enabled for update;
 if not found then raise insufficient_privilege;end if;
 select m.seat into s from island_account_draft.memberships m
 join island_account_draft.worlds w on w.world_id=m.world_id
 where m.account_id=p_account and m.world_id=p_world and m.enabled and w.enabled for share of m,w;
 if not found then raise insufficient_privilege;end if;
 return s;
end;
$$;
create function island_account_draft.lock_session(p_nonce uuid)
returns island_account_draft.sessions language plpgsql security definer set search_path='' as $$
declare s island_account_draft.sessions%rowtype;
begin
 select * into s from island_account_draft.sessions where nonce=p_nonce;
 if not found then raise insufficient_privilege;end if;
 perform island_account_draft.lock_member(s.account_id,s.world_id);
 -- Account lock precedes session/lease lock; re-read after taking it.
 select * into s from island_account_draft.sessions where nonce=p_nonce for update;
 if not found or s.revoked or s.expires_at<=clock_timestamp() then raise insufficient_privilege;end if;
 return s;
end;
$$;
create function public.island_account_session_draft(p_account uuid,p_world text,p_nonce uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare seat smallint; expiry timestamptz;
begin
 seat:=island_account_draft.lock_member(p_account,p_world);
 expiry:=clock_timestamp()+interval '15 minutes';
 insert into island_account_draft.sessions(nonce,account_id,world_id,expires_at)
 values(p_nonce,p_account,p_world,expiry);
 return jsonb_build_object('world',p_world,'seat',seat,'expires',expiry);
end;
$$;
create function public.island_account_lease_draft(p_nonce uuid,p_operation text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s island_account_draft.sessions%rowtype;l island_account_draft.leases%rowtype;
 seat smallint;epoch bigint;deadline timestamptz;t timestamptz;
begin
 if p_operation is null or p_operation not in ('claim','renew','release') then raise invalid_parameter_value;end if;
 s:=island_account_draft.lock_session(p_nonce);
 select m.seat into seat from island_account_draft.memberships m where m.world_id=s.world_id and m.account_id=s.account_id;
 select * into l from island_account_draft.leases where account_id=s.account_id for update;
 t:=clock_timestamp();
 if l.nonce is not null and l.until_at<=t then
  update island_account_draft.sessions set revoked=true where nonce=l.nonce;
  delete from island_account_draft.leases where account_id=s.account_id;
  -- Commit revocation instead of raising and rolling it back.
  if l.nonce=p_nonce then return '{"ok":false}'::jsonb;end if;
  l:=null;
 end if;
 if p_operation='release' then
  if l.nonce is null or l.nonce<>p_nonce then return '{"ok":false}'::jsonb;end if;
  update island_account_draft.sessions set revoked=true where nonce=p_nonce;
  delete from island_account_draft.leases where account_id=s.account_id;
  return '{"ok":true}'::jsonb;
 end if;
 if s.expires_at<=t or l.nonce is not null and l.nonce<>p_nonce or
  p_operation='renew' and l.nonce is null then return '{"ok":false}'::jsonb;end if;
 deadline:=least(s.expires_at,t+interval '45 seconds');
 if l.nonce is null then
  update island_account_draft.accounts set generation=generation+1 where account_id=s.account_id returning generation into epoch;
  insert into island_account_draft.leases values(s.account_id,s.world_id,seat,p_nonce,epoch,deadline);
 else
  update island_account_draft.leases set until_at=deadline where account_id=s.account_id returning generation into epoch;
 end if;
 return jsonb_build_object('ok',true,'world',s.world_id,'seat',seat,'generation',epoch,'until',deadline);
end;
$$;
create function island_account_draft.active_session(p_nonce uuid)
returns island_account_draft.sessions language plpgsql security definer set search_path='' as $$
declare s island_account_draft.sessions%rowtype;
begin
 s:=island_account_draft.lock_session(p_nonce);
 perform 1 from island_account_draft.leases where account_id=s.account_id and world_id=s.world_id and nonce=p_nonce and until_at>clock_timestamp() for share;
 if not found then raise insufficient_privilege;end if;
 return s;
end;
$$;

-- No public/anonymous/browser RPC; no direct schema usage. A trusted backend
-- alone calls named public wrappers. Do not add these to current live API.
revoke all on all functions in schema island_account_draft from public,anon,authenticated,service_role;
revoke all on function public.island_account_session_draft(uuid,text,uuid) from public,anon,authenticated,service_role;
revoke all on function public.island_account_lease_draft(uuid,text) from public,anon,authenticated,service_role;
grant execute on function public.island_account_session_draft(uuid,text,uuid) to service_role;
grant execute on function public.island_account_lease_draft(uuid,text) to service_role;
-- Readiness is trusted administration-only metadata, never a public roster.
-- This is an exact provisioning check, NOT a game/runtime deployment gate.
create function public.island_account_readiness_draft()
returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object(
 'accounts',(select count(*) from island_account_draft.accounts where enabled),
 'memberships',(select count(*) from island_account_draft.memberships where enabled),
 'worlds',(select count(*) from island_account_draft.worlds where enabled),
 'provisioned',(select count(*)=9 from island_account_draft.accounts where enabled)
  and (select count(*)=15 from island_account_draft.memberships where enabled)
  and (select count(*)=4 from island_account_draft.worlds where enabled),
 'gameReady',false)
$$;
revoke all on function public.island_account_readiness_draft() from public,anon,authenticated,service_role;
grant execute on function public.island_account_readiness_draft() to service_role;
