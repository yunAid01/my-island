begin;
-- Additive, preview only. Do not apply or enable until the client stops its
-- private online resource reward path and existing cooldowns have aged out.
create table island_private.resource_preview (
 scope text primary key references island_private.save_keys(scope) check (scope = 'preview'),
 revision bigint not null check (revision > 0 and revision <= 9007199254740991),
 state jsonb not null check (jsonb_typeof(state) = 'object' and octet_length(state::text) <= 98304)
);
alter table island_private.resource_preview enable row level security;
revoke all on island_private.resource_preview from public, anon, authenticated;

create function public.island_resource_preview_v1(
 access_key text, player int, operation text,
 expected_resource_revision bigint default null, expected_profile_revision bigint default null,
 new_resources jsonb default null, new_profile_state jsonb default null
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 env text;
 target_slot int;
 resource_rev bigint;
 profile_rev bigint;
 original_resources jsonb;
 timestamp_ms bigint;
 result jsonb;
begin
 select scope into env from island_private.save_keys
 where fingerprint=sha256(convert_to(access_key,'UTF8'));
 if env is distinct from 'preview' or player is null or player not between 0 and 3 then
  raise insufficient_privilege;
 end if;
 target_slot := player % 2;
 timestamp_ms := floor(extract(epoch from clock_timestamp()) * 1000)::bigint;
 if operation = 'read' then
  if expected_resource_revision is not null or expected_profile_revision is not null
     or new_resources is not null or new_profile_state is not null then raise invalid_parameter_value; end if;
  select jsonb_build_object('now',timestamp_ms,'resource_revision',coalesce(r.revision,0),'resource_state',r.state,
   'profile_revision',coalesce(p.revision,0),'profile_state',p.state)
  into result from (values (1)) as anchor(v)
  left join island_private.resource_preview r on r.scope=env
  left join island_private.profiles p on p.scope=env and p.role_id=target_slot;
  return result;
 end if;
 if operation not in ('init','claim') or operation is null or new_resources is null
    or jsonb_typeof(new_resources) is distinct from 'object' then raise invalid_parameter_value; end if;
 if operation='init' then
  if expected_resource_revision is distinct from 0 or expected_profile_revision is not null
     or new_profile_state is not null then raise invalid_parameter_value; end if;
  -- The database clock establishes the migration quarantine, not client time.
  insert into island_private.resource_preview(scope,revision,state)
  values(env,1,jsonb_set(new_resources,'{availableAt}',to_jsonb(timestamp_ms+3600000),true))
  on conflict do nothing returning revision into resource_rev;
  if resource_rev is null then return '{"conflict":true}'::jsonb; end if;
  return '{"ok":true}'::jsonb;
 end if;
 if expected_resource_revision is null or expected_resource_revision not between 1 and 9007199254740990
    or expected_profile_revision is null or expected_profile_revision not between 1 and 9007199254740990
    or new_profile_state is null or jsonb_typeof(new_profile_state) is distinct from 'object'
    or (new_profile_state->'version') is distinct from '1'::jsonb
    or (new_profile_state->'role') is distinct from to_jsonb(target_slot)
    or octet_length(new_profile_state::text)>65536 then raise invalid_parameter_value; end if;
 -- Stable lock order: resource ledger, then selected physical archive row.
 select revision,state into resource_rev,original_resources from island_private.resource_preview
 where scope=env for update;
 if resource_rev is distinct from expected_resource_revision then return '{"conflict":true}'::jsonb; end if;
 if original_resources->'fingerprint' is distinct from new_resources->'fingerprint'
    or original_resources->'availableAt' is distinct from new_resources->'availableAt'
    or timestamp_ms < (original_resources->>'availableAt')::bigint
    or (new_resources->'world'->>'revision')::bigint is distinct from (original_resources->'world'->>'revision')::bigint+1
    then raise invalid_parameter_value; end if;
 select revision into profile_rev from island_private.profiles
 where scope=env and role_id=target_slot for update;
 if profile_rev is distinct from expected_profile_revision then return '{"conflict":true}'::jsonb; end if;
 -- Both revisions are locked and validated before either mutation. A constraint
 -- failure or interrupted commit rolls back the receipt and the inventory alike.
 update island_private.profiles set revision=revision+1,state=new_profile_state,saved_at=clock_timestamp()
 where scope=env and role_id=target_slot;
 update island_private.resource_preview set revision=revision+1,state=new_resources where scope=env;
 return '{"ok":true}'::jsonb;
end;
$$;
revoke all on function public.island_resource_preview_v1(text,int,text,bigint,bigint,jsonb,jsonb) from public, anon, authenticated;
grant execute on function public.island_resource_preview_v1(text,int,text,bigint,bigint,jsonb,jsonb) to anon;
notify pgrst, 'reload schema';
commit;
