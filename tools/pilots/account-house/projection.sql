-- Local-only consent scoped room snapshot. No hosted route or automatic migration.
-- The service verifies signed challenge/grant before calling read mode.
create function public.island_account_house_draft(p_nonce uuid,p_peer smallint,p_peer_generation bigint,p_read boolean,p_after bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s island_account_draft.sessions%rowtype; self_lease island_account_draft.leases%rowtype;
 peer island_account_draft.leases%rowtype;e island_account_draft.estates%rowtype;
 identity jsonb; rooms jsonb:='[]'::jsonb; raw jsonb; finish jsonb; pieces jsonb;
 slot integer;level integer;i integer;
begin
 s:=island_account_draft.active_session(p_nonce);
 select * into strict self_lease from island_account_draft.leases where account_id=s.account_id;
 select l.* into peer from island_account_draft.leases l
 join island_account_draft.sessions ss on ss.nonce=l.nonce and not ss.revoked and ss.expires_at>clock_timestamp()
 join island_account_draft.memberships m on m.world_id=l.world_id and m.account_id=l.account_id and m.seat=l.seat and m.enabled
 join island_account_draft.accounts a on a.account_id=l.account_id and a.enabled
 where l.world_id=s.world_id and l.seat=p_peer and l.until_at>clock_timestamp();
 if peer.nonce is null or peer.account_id=s.account_id or
 (p_peer_generation is not null and peer.generation<>p_peer_generation) or p_read is null
 then raise insufficient_privilege;end if;
 identity:=jsonb_build_object('accountId',s.account_id,'worldId',s.world_id,'role',self_lease.seat,'generation',self_lease.generation);
 if not p_read then return jsonb_build_object('identity',identity,'peerGeneration',peer.generation);end if;
 if p_peer_generation is null or p_after is null or p_after<0 then raise invalid_parameter_value;end if;
 select * into e from island_account_draft.estates where world_id=s.world_id and account_id=peer.account_id;
 if e.revision is null or e.revision<=p_after then return jsonb_build_object('identity',identity,'peerGeneration',peer.generation,'snapshot',null);end if;
 slot:=peer.seat%2;
 -- Wire-slot is a visual compatibility key ONLY; row identity was the actual peer UUID.
 raw:=e.state#>array['home','levels',slot::text];
 if jsonb_typeof(raw) is distinct from 'number' or raw::text not in ('0','1','2','3') then raise invalid_parameter_value;end if;
 level:=(raw::text)::int;
 for i in 0..level loop
  raw:=coalesce(e.state#>array['home','furnitureRooms',slot::text||'.'||i::text],'[]'::jsonb);
  if jsonb_typeof(raw)<>'array' or jsonb_array_length(raw)>70 then raise invalid_parameter_value;end if;
  if exists(select from jsonb_array_elements(raw) p where jsonb_typeof(p)<>'object'
      or jsonb_typeof(p->'index') is distinct from 'number' or jsonb_typeof(p->'x') is distinct from 'number'
      or jsonb_typeof(p->'z') is distinct from 'number' or jsonb_typeof(p->'turn') is distinct from 'number')
  then raise invalid_parameter_value;end if;
  select coalesce(jsonb_agg(jsonb_build_object('index',p->'index','x',p->'x','z',p->'z','turn',p->'turn') order by ord),'[]'::jsonb)
  into pieces from jsonb_array_elements(raw) with ordinality item(p,ord);
  raw:=e.state#>array['home','roomFinishes',i::text];
  finish:=null;
  if raw is not null then
   if jsonb_typeof(raw)<>'object' or exists(select from unnest(array['wall','floor','quilt','rug','bedside','cabinet','desk']) k
     where jsonb_typeof(raw->k) is distinct from 'number') then raise invalid_parameter_value;end if;
   finish:=jsonb_build_object('wall',raw->'wall','floor',raw->'floor','quilt',raw->'quilt','rug',raw->'rug',
      'bedside',raw->'bedside','cabinet',raw->'cabinet','desk',raw->'desk');
  end if;
  rooms:=rooms||jsonb_build_array(jsonb_build_object('room',i,'finish',finish,'pieces',pieces));
 end loop;
 return jsonb_build_object('identity',identity,'peerGeneration',peer.generation,
   'snapshot',jsonb_build_object('owner',peer.seat,'revision',e.revision,'level',level,'rooms',rooms));
end
$$;
revoke all on function public.island_account_house_draft(uuid,smallint,bigint,boolean,bigint) from public,anon,authenticated,service_role;
grant execute on function public.island_account_house_draft(uuid,smallint,bigint,boolean,bigint) to service_role;
