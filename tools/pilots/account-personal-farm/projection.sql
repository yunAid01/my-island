-- Local synthetic projection proof only. Not a hosted migration.
-- Service-only, nonce-derived scope. Never select another estate's raw JSON.
create function public.island_account_personal_farm_draft(p_nonce uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s island_account_draft.sessions%rowtype; m record; actor_seat smallint;
 fixed jsonb; free jsonb; fields jsonb:='[]'::jsonb;
begin
 s:=island_account_draft.active_session(p_nonce);
 select seat into actor_seat from island_account_draft.memberships
 where world_id=s.world_id and account_id=s.account_id and enabled;
 if actor_seat is null then raise insufficient_privilege;end if;
 for m in
  select member.seat,e.state from island_account_draft.memberships member
  join island_account_draft.accounts a on a.account_id=member.account_id and a.enabled
  left join island_account_draft.estates e on e.world_id=member.world_id and e.account_id=member.account_id
  where member.world_id=s.world_id and member.enabled order by member.seat
 loop
  fixed:=coalesce(m.state#>'{home,plots}','[]'::jsonb);
  free:=coalesce(m.state#>'{home,freePlots}','[]'::jsonb);
  if jsonb_typeof(fixed)<>'array' or jsonb_typeof(free)<>'array' then raise invalid_parameter_value;end if;
  if jsonb_array_length(fixed) not in (0,4,12) or jsonb_array_length(free)>48 then raise invalid_parameter_value;end if;
  if exists(select from jsonb_array_elements(fixed) p where jsonb_typeof(p)<>'object'
      or jsonb_typeof(p->'crop') is distinct from 'number' or jsonb_typeof(p->'watered') is distinct from 'number'
      or jsonb_typeof(p->'dug') is distinct from 'boolean')
    or exists(select from jsonb_array_elements(free) p where jsonb_typeof(p)<>'object'
      or jsonb_typeof(p->'region') is distinct from 'string' or jsonb_typeof(p->'seed') is distinct from 'number'
      or jsonb_typeof(p->'x') is distinct from 'number' or jsonb_typeof(p->'z') is distinct from 'number'
      or jsonb_typeof(p->'crop') is distinct from 'number' or jsonb_typeof(p->'watered') is distinct from 'number'
      or jsonb_typeof(p->'dug') is distinct from 'boolean') then raise invalid_parameter_value;end if;
  -- Construct an explicit projection even for corrupted rows. Never return
  -- raw objects, extra fields, private account IDs, or save revisions.
  select coalesce(jsonb_agg(jsonb_build_object('crop',p->'crop','watered',p->'watered','dug',p->'dug') order by ord),'[]'::jsonb)
  into fixed from jsonb_array_elements(fixed) with ordinality as item(p,ord);
  select coalesce(jsonb_agg(jsonb_build_object('region',p->'region','seed',p->'seed','x',p->'x','z',p->'z',
  'crop',p->'crop','watered',p->'watered','dug',p->'dug') order by ord),'[]'::jsonb)
  into free from jsonb_array_elements(free) with ordinality as item(p,ord);
  fields:=fields||jsonb_build_array(jsonb_build_object('seat',m.seat,'fixed',fixed,'plots',free));
 end loop;
 -- Caller identity is backend-only and must match the signed token.
 return jsonb_build_object('identity',jsonb_build_object('accountId',s.account_id,'worldId',s.world_id,'role',actor_seat),'fields',fields);
end
$$;
revoke all on function public.island_account_personal_farm_draft(uuid) from public,anon,authenticated,service_role;
grant execute on function public.island_account_personal_farm_draft(uuid) to service_role;
