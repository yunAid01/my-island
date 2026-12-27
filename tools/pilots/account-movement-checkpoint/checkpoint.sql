-- Local-only additive proposal. Never apply to the live schema or staging.
-- Trusted service owns the geometry reducer; browsers never call these RPCs.
create table island_account_draft.movement_checkpoint (
 account_id uuid primary key references island_account_draft.accounts(account_id) on delete cascade,
 nonce uuid not null, generation bigint not null check(generation>0),
 revision bigint not null check(revision between 1 and 9007199254740991),
 state jsonb not null check(jsonb_typeof(state)='object' and octet_length(state::text)<=1024)
);
alter table island_account_draft.movement_checkpoint enable row level security;
revoke all on island_account_draft.movement_checkpoint from public,anon,authenticated,service_role;

create function public.island_account_movement_read_draft(p_nonce uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s island_account_draft.sessions%rowtype;l island_account_draft.leases%rowtype;
 m island_account_draft.movement_checkpoint%rowtype;tool text;
begin
 s:=island_account_draft.active_session(p_nonce);
 select * into strict l from island_account_draft.leases where account_id=s.account_id;
 select * into m from island_account_draft.movement_checkpoint where account_id=s.account_id and nonce=l.nonce and generation=l.generation;
 select state->>'tool' into tool from island_account_draft.personal_progress where account_id=s.account_id;
 return jsonb_build_object('identity',jsonb_build_object('accountId',s.account_id,'worldId',s.world_id,'role',l.seat,'nonce',l.nonce,'generation',l.generation),
 'revision',coalesce(m.revision,0),'state',m.state,'tool',tool);
end;
$$;

-- active_session locks the account before checkpoint or profile/world state,
-- same lock order as existing commits. Each successful batch rewrites one
-- tiny row; only a crossing calls general profile/world commit with a receipt.
create function public.island_account_movement_write_draft(p_nonce uuid,p_expected bigint,p_state jsonb,
 p_operation uuid,p_asset_rev bigint,p_assets jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s island_account_draft.sessions%rowtype;l island_account_draft.leases%rowtype;
 m island_account_draft.movement_checkpoint%rowtype; answer jsonb;
begin
 s:=island_account_draft.active_session(p_nonce);
 select * into strict l from island_account_draft.leases where account_id=s.account_id;
 if p_expected is null or p_expected not between 0 and 9007199254740990 or p_state is null
 or jsonb_typeof(p_state)<>'object' or octet_length(p_state::text)>1024
 or (p_operation is null)<>(p_asset_rev is null) or (p_asset_rev is null)<>(p_assets is null)
 then raise invalid_parameter_value;end if;
 select * into m from island_account_draft.movement_checkpoint where account_id=s.account_id and nonce=l.nonce and generation=l.generation;
 if coalesce(m.revision,0)<>p_expected then return '{"conflict":true}'::jsonb;end if;
 if p_operation is not null then
  answer:=public.island_account_commit_draft(p_nonce,p_operation,p_asset_rev,p_assets,null,null,null,null);
  if answer->>'conflict'='true' then return answer;end if;
 end if;
 insert into island_account_draft.movement_checkpoint values(s.account_id,l.nonce,l.generation,p_expected+1,p_state)
 on conflict(account_id) do update set nonce=excluded.nonce,generation=excluded.generation,revision=excluded.revision,state=excluded.state;
 return jsonb_build_object('revision',p_expected+1);
end;
$$;

-- Optional gate for future spatial domains. They MUST use this wrapper with
-- exact observed movement revision, never stale position + generic commit.
create function public.island_account_movement_action_draft(p_nonce uuid,p_expected bigint,p_operation uuid,
 p_asset_rev bigint,p_assets jsonb,p_world_rev bigint,p_world jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s island_account_draft.sessions%rowtype;l island_account_draft.leases%rowtype;rev bigint;
begin
 s:=island_account_draft.active_session(p_nonce);
 select * into strict l from island_account_draft.leases where account_id=s.account_id;
 select revision into rev from island_account_draft.movement_checkpoint where account_id=s.account_id and nonce=l.nonce and generation=l.generation;
 if rev is null or p_expected is distinct from rev then return '{"conflict":true}'::jsonb;end if;
 return public.island_account_commit_draft(p_nonce,p_operation,p_asset_rev,p_assets,null,null,p_world_rev,p_world);
end;
$$;
revoke all on function public.island_account_movement_read_draft(uuid) from public,anon,authenticated,service_role;
revoke all on function public.island_account_movement_write_draft(uuid,bigint,jsonb,uuid,bigint,jsonb) from public,anon,authenticated,service_role;
revoke all on function public.island_account_movement_action_draft(uuid,bigint,uuid,bigint,jsonb,bigint,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.island_account_movement_read_draft(uuid) to service_role;
grant execute on function public.island_account_movement_write_draft(uuid,bigint,jsonb,uuid,bigint,jsonb) to service_role;
grant execute on function public.island_account_movement_action_draft(uuid,bigint,uuid,bigint,jsonb,bigint,jsonb) to service_role;
