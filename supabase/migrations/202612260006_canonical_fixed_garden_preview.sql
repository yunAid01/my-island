-- Additive preview-only Kkuik canonical fixed garden. Requires legacy profiles (001),
-- not common-free or independent world migrations. Never modifies old rows
-- during installation; no automatic seed, copy, update or delete.
begin;
create table island_private.common_fixed_gardens (
 scope text not null references island_private.save_keys(scope),
 world text not null check(world='kkuik'),
 revision bigint not null check(revision>0),
 state jsonb not null check(jsonb_typeof(state)='object' and octet_length(state::text)<=32768),
 primary key(scope,world)
);
alter table island_private.common_fixed_gardens enable row level security;
revoke all on island_private.common_fixed_gardens from public,anon,authenticated;

create function public.island_common_fixed_farm_v1(access_key text,world_id text,player int,session_id uuid,
 expected_field bigint,new_field jsonb,expected_profile bigint,new_profile jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare env text; slot int; field_result jsonb; profile_result jsonb; written bigint;
begin
 select scope into env from island_private.save_keys where fingerprint=sha256(convert_to(access_key,'UTF8'));
 -- Preview scope only, all four legacy Kkuik roles. Other worlds and
 -- session-bound world tokens have no authority here even if later enabled.
 if env is distinct from 'preview' or world_id is distinct from 'kkuik'
 or player is null or player not between 0 and 3 or session_id is not null then raise insufficient_privilege; end if;
 slot=player%2;
 if expected_field is null and new_field is null and expected_profile is null and new_profile is null then
  select jsonb_build_object('revision',revision,'state',state) into field_result
   from island_private.common_fixed_gardens where scope=env and world=world_id;
  profile_result=public.island_profile_v1(access_key,slot,null,null);
  return jsonb_build_object('field',coalesce(field_result,'{"revision":0,"state":null}'::jsonb),'profile',profile_result);
 end if;
 if expected_field is null or expected_field<0 or new_field is null or expected_profile is null or expected_profile<0
 or new_profile is null or (new_field->'revision') is distinct from to_jsonb(expected_field+1) then raise invalid_parameter_value; end if;
 -- If either CAS fails, the exception rolls back every write in this subtransaction.
 begin
  profile_result=public.island_profile_v1(access_key,slot,expected_profile,new_profile);
  if (profile_result->>'revision')::bigint is distinct from expected_profile+1 then raise serialization_failure; end if;
  if expected_field=0 then
   insert into island_private.common_fixed_gardens(scope,world,revision,state) values(env,world_id,1,new_field)
    on conflict do nothing returning revision into written;
  else
   update island_private.common_fixed_gardens set revision=revision+1,state=new_field
    where scope=env and world=world_id and revision=expected_field returning revision into written;
  end if;
  if written is distinct from expected_field+1 then raise serialization_failure; end if;
  return jsonb_build_object('revision',written,'profileRevision',expected_profile+1);
 exception when serialization_failure then
  return '{"conflict":true}'::jsonb;
 end;
end;
$$;
revoke all on function public.island_common_fixed_farm_v1(text,text,int,uuid,bigint,jsonb,bigint,jsonb) from public,anon,authenticated;
grant execute on function public.island_common_fixed_farm_v1(text,text,int,uuid,bigint,jsonb,bigint,jsonb) to anon;
notify pgrst,'reload schema';
commit;
