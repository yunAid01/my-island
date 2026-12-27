-- DRAFT: trusted server must validate game rules before CAS. This tests storage
-- atomicity and authorization boundaries, not domain-level reward validation.
create function public.island_account_read_draft(p_nonce uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s island_account_draft.sessions%rowtype; a jsonb;e jsonb;w jsonb;actor_seat smallint;
begin
 s:=island_account_draft.active_session(p_nonce);
 select seat into actor_seat from island_account_draft.memberships where world_id=s.world_id and account_id=s.account_id;
 select jsonb_build_object('revision',revision,'state',state) into a from island_account_draft.personal_progress where account_id=s.account_id;
 select jsonb_build_object('revision',revision,'state',state) into e from island_account_draft.estates where world_id=s.world_id and account_id=s.account_id;
 select jsonb_build_object('revision',revision,'state',state) into w from island_account_draft.world_state where world_id=s.world_id;
 return jsonb_build_object('identity',jsonb_build_object('accountId',s.account_id,'worldId',s.world_id,'role',actor_seat),'assets',coalesce(a,'{"revision":0,"state":null}'::jsonb),
  'estate',coalesce(e,'{"revision":0,"state":null}'::jsonb),'world',w);
end;
$$;

-- At least one expected/new pair required; omitted pair is untouched.
-- All comparisons happen before any write. Account row lock serializes all
-- personal/estate operations; world row lock serializes shared-world CAS.
-- Receipt hash binds operation id to the exact revision/state payloads.
create function public.island_account_commit_draft(p_nonce uuid,p_operation uuid,
 p_asset_rev bigint,p_assets jsonb,p_estate_rev bigint,p_estate jsonb,p_world_rev bigint,p_world jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s island_account_draft.sessions%rowtype;ar bigint;er bigint;wr bigint;
 digest bytea;old island_account_draft.receipts%rowtype;answer jsonb;
begin
 s:=island_account_draft.active_session(p_nonce);
 if p_operation is null or (p_asset_rev is null and p_estate_rev is null and p_world_rev is null) or
  (p_asset_rev is null)<>(p_assets is null) or (p_estate_rev is null)<>(p_estate is null) or (p_world_rev is null)<>(p_world is null) or
  (p_asset_rev is not null and (p_asset_rev not between 0 and 9007199254740990 or jsonb_typeof(p_assets)<>'object' or octet_length(p_assets::text)>65536)) or
  (p_estate_rev is not null and (p_estate_rev not between 0 and 9007199254740990 or jsonb_typeof(p_estate)<>'object' or octet_length(p_estate::text)>65536)) or
  (p_world_rev is not null and (p_world_rev not between 0 and 9007199254740990 or jsonb_typeof(p_world)<>'object' or octet_length(p_world::text)>262144))
  then raise invalid_parameter_value;end if;
 digest:=sha256(convert_to(jsonb_build_array(p_asset_rev,p_assets,p_estate_rev,p_estate,p_world_rev,p_world)::text,'UTF8'));
 select * into old from island_account_draft.receipts where world_id=s.world_id and account_id=s.account_id and operation_id=p_operation;
 if found then
  if old.request_hash<>digest then raise invalid_parameter_value;end if;
  return old.response||'{"replayed":true}'::jsonb;
 end if;
 -- Lock the shared row even for personal-only writes so the returned three
 -- revisions describe a coherent storage transaction.
 select revision into wr from island_account_draft.world_state where world_id=s.world_id for update;
 if not found then raise insufficient_privilege;end if;
 select revision into ar from island_account_draft.personal_progress where account_id=s.account_id;
 ar:=coalesce(ar,0);
 select revision into er from island_account_draft.estates where world_id=s.world_id and account_id=s.account_id;
 er:=coalesce(er,0);
 if (p_asset_rev is not null and p_asset_rev<>ar) or (p_estate_rev is not null and p_estate_rev<>er) or
  (p_world_rev is not null and p_world_rev<>wr) then return '{"conflict":true}'::jsonb;end if;
 if p_asset_rev is not null then
  ar:=ar+1;
  insert into island_account_draft.personal_progress values(s.account_id,ar,p_assets)
   on conflict(account_id) do update set revision=excluded.revision,state=excluded.state;
 end if;
 if p_estate_rev is not null then
  er:=er+1;
  insert into island_account_draft.estates values(s.world_id,s.account_id,er,p_estate)
   on conflict(world_id,account_id) do update set revision=excluded.revision,state=excluded.state;
 end if;
 if p_world_rev is not null then
  wr:=wr+1;
  update island_account_draft.world_state set revision=wr,state=p_world where world_id=s.world_id;
 end if;
 answer:=jsonb_build_object('assetsRevision',ar,'estateRevision',er,'worldRevision',wr,'replayed',false);
 insert into island_account_draft.receipts values(s.world_id,s.account_id,p_operation,digest,answer);
 return answer;
end;
$$;
revoke all on function public.island_account_read_draft(uuid) from public,anon,authenticated,service_role;
revoke all on function public.island_account_commit_draft(uuid,uuid,bigint,jsonb,bigint,jsonb,bigint,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.island_account_read_draft(uuid) to service_role;
grant execute on function public.island_account_commit_draft(uuid,uuid,bigint,jsonb,bigint,jsonb,bigint,jsonb) to service_role;
