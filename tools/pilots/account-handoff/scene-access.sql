-- Closed dependency, service role only. A null nonce checks the admission
-- window; every private operation also requires a current, scoped lease.
create function public.island_account_scene_access_draft(p_nonce uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare t timestamptz:=clock_timestamp();
begin
 if not exists(select 1 from island_account_draft.quota_guard q
    where q.singleton and q.enabled and q.mode='verified-preview'
    and q.end_at<=q.provider_observed_at+interval '10 minutes'
    and q.read_limit between 1 and 10 and q.grant_limit between 1 and 6 and q.auth_limit between 1 and 30
    and q.move_limit between 1 and 8 and q.message_limit between 1 and 40
    and island_account_draft.quota_state(q,t)='ready')
  or not exists(select from island_account_draft.server_hint_gate where singleton and enabled)
  or not exists(select from island_account_draft.realtime_gate where singleton and enabled)
  or public.island_account_readiness_draft() is distinct from
   '{"accounts":9,"memberships":15,"worlds":4,"provisioned":true,"gameReady":false}'::jsonb
  or (select count(*) from island_account_draft.accounts)<>9
  or (select count(distinct right(login_id,1)) from island_account_draft.accounts
       where login_id ~ '^fixture_[0-9a-f]{10}_[0-8]$')<>9
  or (select count(distinct left(login_id,18)) from island_account_draft.accounts)<>1
  or (select count(*) from island_account_draft.personal_progress where revision=1)<>9
  or (select count(*) from island_account_draft.estates where revision=1)<>15
  or (select count(*) from island_account_draft.world_state where revision=0 and state='{}'::jsonb)<>4
  or exists(select from island_account_draft.receipts)
  or (select count(*) from island_account_draft.sessions)>3
  or exists(select from island_account_draft.sessions s join island_account_draft.memberships m using(account_id,world_id)
            where (m.world_id,m.seat) not in (('dkrc',0),('dkrc',1),('janghowon',2)))
  or exists(select from island_account_draft.sessions group by account_id having count(*)>1)
  then return false;end if;
 if p_nonce is null then return (select count(*)<3 from island_account_draft.sessions);end if;
 return exists(select from island_account_draft.leases l
  join island_account_draft.sessions s using(nonce,account_id,world_id)
  join island_account_draft.accounts a using(account_id)
  where l.nonce=p_nonce and l.until_at>t and not s.revoked and s.expires_at>t
  and l.generation=a.generation and a.generation=1 and a.enabled and
   ((l.world_id='dkrc' and l.seat in (0,1) and right(a.login_id,1)=l.seat::text)
     or (l.world_id='janghowon' and l.seat=2 and right(a.login_id,1)='5')));
end
$$;
revoke all on function public.island_account_scene_access_draft(uuid) from public,anon,authenticated,service_role;
grant execute on function public.island_account_scene_access_draft(uuid) to service_role;
