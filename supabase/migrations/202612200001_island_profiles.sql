begin;
create schema if not exists island_private;
revoke all on schema island_private from public, anon, authenticated;
create table island_private.save_keys (
  scope text primary key check (scope in ('production','preview')),
  fingerprint bytea not null unique
);
create table island_private.profiles (
  scope text not null references island_private.save_keys(scope),
  role_id int not null check (role_id in (0,1)),
  revision bigint not null check (revision > 0),
  state jsonb not null check (jsonb_typeof(state) = 'object' and octet_length(state::text) <= 65536),
  saved_at timestamptz not null default now(),
  primary key (scope, role_id)
);
alter table island_private.save_keys enable row level security;
alter table island_private.profiles enable row level security;
revoke all on island_private.save_keys, island_private.profiles from public, anon, authenticated;
create function public.island_profile_v1(access_key text, player int, expected_revision bigint, new_state jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  env text;
  result jsonb;
  written bigint;
begin
  select scope into env from island_private.save_keys
    where fingerprint = sha256(convert_to(access_key,'UTF8'));
  if env is null or player is null or player not in (0,1) then
    raise insufficient_privilege;
  end if;
  if expected_revision is null and new_state is null then
    select jsonb_build_object('revision',revision,'state',state) into result
      from island_private.profiles where scope=env and role_id=player;
    return coalesce(result,'{"revision":0,"state":null}'::jsonb);
  end if;
  if expected_revision is null or expected_revision < 0 or new_state is null
     or (new_state->'version') is distinct from '1'::jsonb
     or (new_state->'role') is distinct from to_jsonb(player) then
    raise invalid_parameter_value;
  end if;
  if expected_revision = 0 then
    insert into island_private.profiles(scope,role_id,revision,state)
      values (env,player,1,new_state)
      on conflict do nothing returning revision into written;
  else
    update island_private.profiles
       set revision=revision+1, state=new_state, saved_at=now()
     where scope=env and role_id=player and revision=expected_revision
     returning revision into written;
  end if;
  if written is null then return '{"conflict":true}'::jsonb; end if;
  return jsonb_build_object('revision',written);
end;
$$;
revoke all on function public.island_profile_v1(text,int,bigint,jsonb) from public, authenticated, anon;
grant execute on function public.island_profile_v1(text,int,bigint,jsonb) to anon;
notify pgrst, 'reload schema';
commit;
