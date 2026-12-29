-- REVIEW ONLY. Not a migration. Requires an already approved private account
-- schema, memberships, stored estates, active_session, read_draft and commit_draft.
-- No world, member or account seeding. DO NOT run existing schema.sql on live.
begin;
create schema island_private_life;
revoke all on schema island_private_life from public,anon,authenticated,service_role;
create table island_private_life.bindings (
 world_id text not null, account_id uuid not null, seat smallint not null check(seat in (0,1)),
 issuer text not null check(length(issuer) between 1 and 100),
 subject uuid not null, -- approved immutable opaque subject from existing identity provider
 primary key(world_id,account_id),unique(world_id,issuer,subject),unique(world_id,seat),
 foreign key(world_id,account_id,seat) references island_account_draft.memberships(world_id,account_id,seat)
);
create table island_private_life.homes (
 world_id text not null,account_id uuid not null,
 state jsonb not null check(jsonb_typeof(state)='object' and octet_length(state::text)<=16384
 and state ?& array['garden','version','job'] and state->'version'='1'::jsonb
 and jsonb_typeof(state->'garden')='object' and state->'garden'->>'worldId' is not distinct from world_id),
 primary key(world_id,account_id),
 foreign key(world_id,account_id) references island_private_life.bindings(world_id,account_id)
);
alter table island_private_life.bindings enable row level security;
alter table island_private_life.homes enable row level security;
revoke all on all tables in schema island_private_life from public,anon,authenticated,service_role;

-- Returns only the active member. Sign-in must independently verify the issuer
-- and subject binding before granting a session. No legacy role-only grants.
create function island_private_life.owner(p_nonce uuid)
returns island_account_draft.sessions language plpgsql security definer set search_path='' as $$
declare s island_account_draft.sessions%rowtype;
begin
 s:=island_account_draft.active_session(p_nonce);
 perform 1 from island_private_life.bindings b join island_account_draft.memberships m
 on (b.world_id,b.account_id,b.seat)=(m.world_id,m.account_id,m.seat)
 where (b.world_id,b.account_id)=(s.world_id,s.account_id) and m.enabled for share of b,m;
 if not found then raise insufficient_privilege;end if;
 return s;
end;
$$;
revoke all on function island_private_life.owner(uuid) from public,anon,authenticated,service_role;

create function public.island_life_read_review(p_nonce uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s island_account_draft.sessions%rowtype; v jsonb; h jsonb;
begin
 s:=island_private_life.owner(p_nonce);
 select state into strict h from island_private_life.homes
 where world_id=s.world_id and account_id=s.account_id for share;
 v:=public.island_account_read_draft(p_nonce);
 return jsonb_set(v,'{estate,privateLife}',h);
end;
$$;

create function public.island_life_commit_review(p_nonce uuid,p_operation uuid,
 p_asset_rev bigint,p_assets jsonb,p_estate_rev bigint,p_estate jsonb,p_life jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s island_account_draft.sessions%rowtype; answer jsonb; h jsonb;
begin
 s:=island_private_life.owner(p_nonce);
 if p_asset_rev is null or p_asset_rev<1 or p_estate_rev is null or p_estate_rev<1 or p_life is null
 or p_assets is null or p_estate is null then raise invalid_parameter_value;end if;
 select state into strict h from island_private_life.homes
 where world_id=s.world_id and account_id=s.account_id for update;
 answer:=public.island_account_commit_draft(p_nonce,p_operation,p_asset_rev,p_assets,p_estate_rev,p_estate,null,null);
 -- Old receipts do not bind the sidecar. Never apply a replay to the garden.
 if answer->>'conflict'='true' or answer->>'replayed'='true' then return '{"conflict":true}'::jsonb;end if;
 if (answer->>'estateRevision')::bigint is distinct from p_estate_rev+1
 or (answer->>'assetsRevision')::bigint is distinct from p_asset_rev+1 then raise invalid_parameter_value;end if;
 update island_private_life.homes set state=p_life where world_id=s.world_id and account_id=s.account_id;
 if not found then raise insufficient_privilege;end if;
 return answer;
end;
$$;
revoke all on function public.island_life_read_review(uuid) from public,anon,authenticated,service_role;
revoke all on function public.island_life_commit_review(uuid,uuid,bigint,jsonb,bigint,jsonb,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.island_life_read_review(uuid),public.island_life_commit_review(uuid,uuid,bigint,jsonb,bigint,jsonb,jsonb) to service_role;
create function public.island_launch_character_local(uuid) returns jsonb language sql security definer set search_path='' as $$select '{}'::jsonb from island_private_life.owner($1)$$;
revoke all on function public.island_launch_character_local(uuid) from public;
grant execute on function public.island_launch_character_local(uuid) to service_role;
commit;
