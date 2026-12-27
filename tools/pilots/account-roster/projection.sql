-- Local proof only. An authenticated caller can see seat/generation presence
-- of the same world, never account IDs, names, passwords or saved inventory.
create function public.island_account_roster_draft(p_nonce uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s island_account_draft.sessions%rowtype; l island_account_draft.leases%rowtype;
 cap int; peers jsonb; deadline bigint;
begin
 s:=island_account_draft.active_session(p_nonce);
 select * into strict l from island_account_draft.leases where account_id=s.account_id and nonce=s.nonce;
 select capacity into strict cap from island_account_draft.worlds where world_id=l.world_id and enabled;
 select coalesce(jsonb_agg(jsonb_build_object('role',p.seat,'generation',p.generation) order by p.seat),'[]'::jsonb)
 into peers from island_account_draft.leases p
 join island_account_draft.accounts a on a.account_id=p.account_id and a.enabled
 join island_account_draft.memberships m on m.world_id=p.world_id and m.account_id=p.account_id and m.seat=p.seat and m.enabled
 join island_account_draft.sessions q on q.nonce=p.nonce and q.account_id=p.account_id and q.world_id=p.world_id
 where p.world_id=l.world_id and p.until_at>clock_timestamp() and q.expires_at>clock_timestamp() and not q.revoked;
 deadline:=floor(extract(epoch from least(l.until_at,s.expires_at,clock_timestamp()+interval '20 seconds'))*1000)::bigint;
 return jsonb_build_object('identity',jsonb_build_object('accountId',s.account_id,'worldId',l.world_id,'role',l.seat,'generation',l.generation),
   'capacity',cap,'until',deadline,'active',peers);
end
$$;
revoke all on function public.island_account_roster_draft(uuid) from public,anon,authenticated,service_role;
grant execute on function public.island_account_roster_draft(uuid) to service_role;
