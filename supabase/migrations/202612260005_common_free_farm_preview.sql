-- Draft: preview-only and additive. Requires world isolation migration first.
-- Do not apply to hosted storage without explicit migration approval.
begin;
create table island_private.common_free_fields (
 scope text not null references island_private.save_keys(scope),
 world text not null check(world in ('kkuik','gang-park-park-min','hyoseon-hyerin')),
 revision bigint not null check(revision>0),
 state jsonb not null check(jsonb_typeof(state)='object' and octet_length(state::text)<=32768),
 primary key(scope,world)
);
alter table island_private.common_free_fields enable row level security;
revoke all on island_private.common_free_fields from public,anon,authenticated;

create function public.island_common_free_farm_v1(access_key text,world_id text,player int,session_id uuid,
 expected_field bigint,new_field jsonb,expected_profile bigint,new_profile jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare env text; slot int; field_result jsonb; profile_result jsonb; written bigint;
begin
 select scope into env from island_private.save_keys where fingerprint=sha256(convert_to(access_key,'UTF8'));
 -- Explicitly block production even if a server accidentally enables the pilot.
 if env is distinct from 'preview' or world_id is null or world_id not in ('kkuik','gang-park-park-min','hyoseon-hyerin')
 or player is null or player not between 0 and 3 or (world_id='hyoseon-hyerin' and player=3) then raise insufficient_privilege; end if;
 slot=player%2;
 if world_id='kkuik' then
  if session_id is not null then raise insufficient_privilege; end if;
 else
  perform 1 from island_private.world_leases where scope=env and world=world_id and seat=player
    and session=session_id and until_at>clock_timestamp() for share;
  if not found then raise insufficient_privilege; end if;
 end if;
 if expected_field is null and new_field is null and expected_profile is null and new_profile is null then
  select jsonb_build_object('revision',revision,'state',state) into field_result
   from island_private.common_free_fields where scope=env and world=world_id;
  if world_id='kkuik' then
   profile_result=public.island_profile_v1(access_key,slot,null,null);
  else
   profile_result=public.island_world_profile_v1(access_key,world_id,player,session_id,slot,null,null);
  end if;
  return jsonb_build_object('field',coalesce(field_result,'{"revision":0,"state":null}'::jsonb),'profile',profile_result);
 end if;
 if expected_field is null or expected_field<0 or new_field is null or expected_profile is null or expected_profile<0
 or new_profile is null or (new_field->'revision') is distinct from to_jsonb(expected_field+1) then raise invalid_parameter_value; end if;
 -- If either CAS fails, the exception rolls back every write in this subtransaction.
 begin
  if world_id='kkuik' then
   profile_result=public.island_profile_v1(access_key,slot,expected_profile,new_profile);
  else
   profile_result=public.island_world_profile_v1(access_key,world_id,player,session_id,slot,expected_profile,new_profile);
  end if;
  if (profile_result->>'revision')::bigint is distinct from expected_profile+1 then raise serialization_failure; end if;
  if expected_field=0 then
   insert into island_private.common_free_fields(scope,world,revision,state) values(env,world_id,1,new_field)
    on conflict do nothing returning revision into written;
  else
   update island_private.common_free_fields set revision=revision+1,state=new_field
    where scope=env and world=world_id and revision=expected_field returning revision into written;
  end if;
  if written is distinct from expected_field+1 then raise serialization_failure; end if;
  return jsonb_build_object('revision',written,'profileRevision',expected_profile+1);
 exception when serialization_failure then
  return '{"conflict":true}'::jsonb;
 end;
end;
$$;
revoke all on function public.island_common_free_farm_v1(text,text,int,uuid,bigint,jsonb,bigint,jsonb) from public,anon,authenticated;
grant execute on function public.island_common_free_farm_v1(text,text,int,uuid,bigint,jsonb,bigint,jsonb) to anon;
notify pgrst,'reload schema';
commit;
