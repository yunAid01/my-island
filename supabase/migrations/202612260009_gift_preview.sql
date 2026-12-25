begin;
create table island_private.gift_preview (
 scope text primary key references island_private.save_keys(scope) check(scope='preview'),
 revision bigint not null check(revision between 1 and 9007199254740991),
 state jsonb not null check(jsonb_typeof(state)='object' and octet_length(state::text)<=65536)
);
alter table island_private.gift_preview enable row level security;
revoke all on island_private.gift_preview from public,anon,authenticated;
create function public.island_gift_preview_v1(access_key text,player int,
 expected_gift bigint default null,expected_rows bigint[] default null,new_gift jsonb default null,new_profile jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare env text; gift_rev bigint; row0 bigint; row1 bigint; result jsonb; slot int;
begin
 select scope into env from island_private.save_keys where fingerprint=sha256(convert_to(access_key,'UTF8'));
 if env is distinct from 'preview' or player is null or player not between 0 and 3 then raise insufficient_privilege; end if;
 slot:=player%2;
 if expected_gift is null then
  if expected_rows is not null or new_gift is not null or new_profile is not null then raise invalid_parameter_value; end if;
  select jsonb_build_object('now',floor(extract(epoch from clock_timestamp())*1000)::bigint,'revision',coalesce(g.revision,0),'state',g.state,
   'rows',jsonb_build_array(jsonb_build_object('revision',coalesce(p0.revision,0),'state',p0.state),jsonb_build_object('revision',coalesce(p1.revision,0),'state',p1.state))) into result
  from (values(1)) anchor(v) left join island_private.gift_preview g on g.scope=env
  left join island_private.profiles p0 on p0.scope=env and p0.role_id=0
  left join island_private.profiles p1 on p1.scope=env and p1.role_id=1;
  return result;
 end if;
 if expected_gift not between 0 and 9007199254740990 or cardinality(expected_rows) is distinct from 2
  or new_gift is null or jsonb_typeof(new_gift) is distinct from 'object' or new_profile is null
  or new_profile->'version' is distinct from '1'::jsonb or new_profile->'role' is distinct from to_jsonb(slot)
  or octet_length(new_profile::text)>65536 then raise invalid_parameter_value; end if;
 -- Serialize even initial ledger creation, then lock archive rows in stable order.
 perform pg_advisory_xact_lock(hashtext('island.preview.gifts.v1'));
 select revision into gift_rev from island_private.gift_preview where scope=env for update;
 select revision into row0 from island_private.profiles where scope=env and role_id=0 for update;
 select revision into row1 from island_private.profiles where scope=env and role_id=1 for update;
 if coalesce(gift_rev,0) is distinct from expected_gift or coalesce(row0,0) is distinct from expected_rows[1]
  or coalesce(row1,0) is distinct from expected_rows[2] or (case slot when 0 then row0 else row1 end) is null then return '{"conflict":true}'::jsonb; end if;
 update island_private.profiles set revision=revision+1,state=new_profile,saved_at=clock_timestamp() where scope=env and role_id=slot;
 insert into island_private.gift_preview(scope,revision,state) values(env,expected_gift+1,new_gift)
 on conflict(scope) do update set revision=excluded.revision,state=excluded.state;
 return '{"ok":true}'::jsonb;
end;$$;
revoke all on function public.island_gift_preview_v1(text,int,bigint,bigint[],jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.island_gift_preview_v1(text,int,bigint,bigint[],jsonb,jsonb) to anon;
notify pgrst,'reload schema';
commit;
