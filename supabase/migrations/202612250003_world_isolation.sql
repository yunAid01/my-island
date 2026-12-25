-- Additive pilot: no writes or ALTERs to legacy couple profiles/gardens.
begin;
create table island_private.world_leases (
 scope text not null references island_private.save_keys(scope),
 world text not null check (world in ('gang-park-park-min','hyoseon-hyerin')),
 seat int not null check (seat between 0 and 3 and (world <> 'hyoseon-hyerin' or seat < 3)),
 session uuid not null,
 until_at timestamptz not null,
 primary key(scope,world,seat)
);
create table island_private.world_profiles (
 scope text not null references island_private.save_keys(scope),
 world text not null check(world in ('gang-park-park-min','hyoseon-hyerin')),
 role_id int not null check(role_id in (0,1)),
 revision bigint not null check(revision > 0),
 state jsonb not null check(jsonb_typeof(state)='object' and octet_length(state::text)<=65536),
 saved_at timestamptz not null default now(),
 primary key(scope,world,role_id)
);
alter table island_private.world_leases enable row level security;
alter table island_private.world_profiles enable row level security;
revoke all on island_private.world_leases,island_private.world_profiles from public,anon,authenticated;

-- Atomically claim or renew one of the world's fixed seats. A client cannot
-- choose a fifth seat or hold the same physical seat from two browsers.
create function public.island_world_lease_v1(access_key text,world_id text,player int,session_id uuid,operation text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare env text; deadline timestamptz; touched boolean;
begin
 select scope into env from island_private.save_keys where fingerprint=sha256(convert_to(access_key,'UTF8'));
 if env is null or world_id is null or world_id not in ('gang-park-park-min','hyoseon-hyerin') or player is null or player not between 0 and 3 or (world_id='hyoseon-hyerin' and player=3) or session_id is null then
  raise insufficient_privilege;
 end if;
 if operation='release' then
  -- Retain the lease deadline so an earlier 30-second realtime JWT cannot overlap a replacement seat.
  update island_private.world_leases set session='00000000-0000-0000-0000-000000000000'::uuid where scope=env and world=world_id and seat=player and session=session_id;
  return jsonb_build_object('ok',true);
 elsif operation='claim' then
  insert into island_private.world_leases(scope,world,seat,session,until_at)
   values(env,world_id,player,session_id,clock_timestamp()+interval '45 seconds')
  on conflict(scope,world,seat) do update set session=excluded.session,until_at=excluded.until_at
   where island_private.world_leases.session=excluded.session or island_private.world_leases.until_at<=clock_timestamp()
  returning until_at into deadline;
 elsif operation='renew' then
  update island_private.world_leases set until_at=clock_timestamp()+interval '45 seconds'
   where scope=env and world=world_id and seat=player and session=session_id and until_at>clock_timestamp()
   returning until_at into deadline;
 else raise invalid_parameter_value;
 end if;
 return jsonb_build_object('ok',deadline is not null,'until',deadline);
end;
$$;
revoke all on function public.island_world_lease_v1(text,text,int,uuid,text) from public,anon,authenticated;
grant execute on function public.island_world_lease_v1(text,text,int,uuid,text) to anon;

-- Existing server-packed two-row archives are scoped to the chosen world.
-- The old RPC is never used for a v2 session. A leased member's server-side
-- request may read both physical rows for mail/cards, not arbitrary worlds.
create function public.island_world_profile_v1(access_key text,world_id text,player int,session_id uuid,slot int,expected_revision bigint,new_state jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare env text; result jsonb; written bigint;
begin
 select scope into env from island_private.save_keys where fingerprint=sha256(convert_to(access_key,'UTF8'));
 if env is null or world_id is null or world_id not in ('gang-park-park-min','hyoseon-hyerin') or player is null or player not between 0 and 3 or (world_id='hyoseon-hyerin' and player=3) or slot is null or slot not in (0,1) or session_id is null then raise insufficient_privilege; end if;
 perform 1 from island_private.world_leases where scope=env and world=world_id and seat=player and session=session_id and until_at>clock_timestamp() for share;
 if not found then raise insufficient_privilege; end if;
 if expected_revision is null and new_state is null then
  select jsonb_build_object('revision',revision,'state',state) into result from island_private.world_profiles where scope=env and world=world_id and role_id=slot;
  return coalesce(result,'{"revision":0,"state":null}'::jsonb);
 end if;
 if expected_revision is null or expected_revision<0 or new_state is null or
  (new_state->'version') is distinct from '1'::jsonb or (new_state->'role') is distinct from to_jsonb(slot) then raise invalid_parameter_value; end if;
 if expected_revision=0 then
  insert into island_private.world_profiles(scope,world,role_id,revision,state)
   values(env,world_id,slot,1,new_state) on conflict do nothing returning revision into written;
 else
  update island_private.world_profiles set revision=revision+1,state=new_state,saved_at=clock_timestamp()
   where scope=env and world=world_id and role_id=slot and revision=expected_revision returning revision into written;
 end if;
 if written is null then return '{"conflict":true}'::jsonb; end if;
 return jsonb_build_object('revision',written);
end;
$$;
revoke all on function public.island_world_profile_v1(text,text,int,uuid,int,bigint,jsonb) from public,anon,authenticated;
grant execute on function public.island_world_profile_v1(text,text,int,uuid,int,bigint,jsonb) to anon;
notify pgrst,'reload schema';
commit;