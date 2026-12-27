-- Local-only extension of the confirmed peer snapshot. No new table or write.
-- Existing nonce/lease/position query supplies exact verified peer list.
create function public.island_account_peers_farm_draft(p_nonce uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r jsonb; events jsonb; field jsonb; now_ms bigint;
begin
 r:=public.island_account_peers_draft(p_nonce);
 now_ms:=floor(extract(epoch from clock_timestamp())*1000)::bigint;
 select coalesce(jsonb_agg(jsonb_build_object('role',p.seat,'generation',p.generation,
 'revision',(receipt->'command'->>'revision')::numeric+1,
 'serial',peer->'serial','action',receipt->'command'->'op','crop',receipt->'event'->'crop',
 'ageMs',now_ms-(receipt->'event'->>'at')::bigint) order by p.seat),'[]'::jsonb)
 into events
 from jsonb_array_elements(r->'peers') peer
 join island_account_draft.leases p on p.world_id=r->'identity'->>'worldId'
  and p.seat=(peer->>'role')::smallint and p.generation=(peer->>'generation')::bigint
 join island_account_draft.accounts a on a.account_id=p.account_id and a.enabled and a.generation=p.generation
 join island_account_draft.memberships m on m.world_id=p.world_id and m.account_id=p.account_id and m.seat=p.seat and m.enabled
 join island_account_draft.sessions q on q.nonce=p.nonce and q.account_id=p.account_id and q.world_id=p.world_id and not q.revoked and q.expires_at>clock_timestamp()
 join island_account_draft.movement_checkpoint c on c.account_id=p.account_id and c.nonce=p.nonce and c.generation=p.generation and c.revision=(peer->>'serial')::bigint
 join island_account_draft.world_state w on w.world_id=p.world_id
 cross join lateral (select w.state->'fixedFarmV1'->'last'->p.seat as receipt) x
 where p.until_at>clock_timestamp() and receipt->>'accountId'=p.account_id::text
 and receipt->'event'->'generation'=peer->'generation'
 and receipt->'event'->'checkpoint'=peer->'serial'
 and receipt->'command'->>'op' in ('dig','plant','water','harvest')
 and case when jsonb_typeof(receipt->'command'->'revision')='number' and jsonb_typeof(w.state->'fixedFarmV1'->'revision')='number'
 then (receipt->'command'->>'revision')::numeric>=0 and (receipt->'command'->>'revision')::numeric<(w.state->'fixedFarmV1'->>'revision')::numeric else false end
 and case when jsonb_typeof(receipt->'event'->'at')='number' then (receipt->'event'->>'at')::numeric between now_ms-3500 and now_ms else false end;
 select case when state ? 'fixedFarmV1' then jsonb_build_object('revision',state->'fixedFarmV1'->'revision','plots',
 (select jsonb_agg(jsonb_build_object('dug',p->'dug','crop',p->'crop','watered',p->'watered') order by ord)
  from jsonb_array_elements(state->'fixedFarmV1'->'plots') with ordinality q(p,ord)))
 else '{"revision":0,"plots":[{"dug":false,"crop":-1,"watered":-1},{"dug":false,"crop":-1,"watered":-1},{"dug":false,"crop":-1,"watered":-1},{"dug":false,"crop":-1,"watered":-1}]}'::jsonb end
 into field from island_account_draft.world_state where world_id=r->'identity'->>'worldId';
 return r||jsonb_build_object('farmEvents',events,'farmField',field);
end
$$;
revoke all on function public.island_account_peers_farm_draft(uuid) from public,anon,authenticated,service_role;
grant execute on function public.island_account_peers_farm_draft(uuid) to service_role;
