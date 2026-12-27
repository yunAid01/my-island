-- Local-only additive draft. Not an applied migration or public browser RPC.
-- Only current same-world lease + checkpoint nonce/generation is accepted.
create function public.island_account_peers_draft(p_nonce uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s island_account_draft.sessions%rowtype; l island_account_draft.leases%rowtype;
 cap int; peers jsonb; now_ms bigint; deadline bigint;
begin
 s:=island_account_draft.active_session(p_nonce);
 select * into strict l from island_account_draft.leases where account_id=s.account_id and nonce=s.nonce;
 select capacity into strict cap from island_account_draft.worlds where world_id=l.world_id and enabled;
 now_ms:=floor(extract(epoch from clock_timestamp())*1000)::bigint;
 select coalesce(jsonb_agg(jsonb_build_object('role',p.seat,'generation',p.generation,
 'serial',c.revision,'at',c.state->'at','until',floor(extract(epoch from least(p.until_at,q.expires_at))*1000)::bigint,
 'point',jsonb_build_object('region',c.state->'p'->'region','seed',c.state->'p'->'seed',
 'x',c.state->'p'->'x','y',c.state->'p'->'y','z',c.state->'p'->'z','yaw',c.state->'p'->'yaw')) order by p.seat),'[]'::jsonb)
 into peers from island_account_draft.leases p
 join island_account_draft.accounts a on a.account_id=p.account_id and a.enabled and a.generation=p.generation
 join island_account_draft.memberships m on m.world_id=p.world_id and m.account_id=p.account_id and m.seat=p.seat and m.enabled
 join island_account_draft.sessions q on q.nonce=p.nonce and q.account_id=p.account_id and q.world_id=p.world_id
 join island_account_draft.movement_checkpoint c on c.account_id=p.account_id and c.nonce=p.nonce and c.generation=p.generation
 where p.world_id=l.world_id and p.account_id<>s.account_id and p.until_at>clock_timestamp() and q.expires_at>clock_timestamp() and not q.revoked
 and c.state->'trip'='null'::jsonb and
 case when jsonb_typeof(c.state->'at')='number' then (c.state->>'at')::numeric between floor(extract(epoch from (q.expires_at-interval '15 minutes'))*1000) and now_ms else false end;
 deadline:=floor(extract(epoch from least(l.until_at,s.expires_at,clock_timestamp()+interval '2 seconds'))*1000)::bigint;
 return jsonb_build_object('identity',jsonb_build_object('accountId',s.account_id,'worldId',l.world_id,'role',l.seat,'nonce',l.nonce,'generation',l.generation),
 'capacity',cap,'until',deadline,'peers',peers);
end
$$;
revoke all on function public.island_account_peers_draft(uuid) from public,anon,authenticated,service_role;
grant execute on function public.island_account_peers_draft(uuid) to service_role;
