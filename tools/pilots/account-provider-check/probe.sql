-- Fragment for window.mjs only. One exact rehearsal, service role only.
declare
 q island_account_draft.quota_guard%rowtype;
 t timestamptz:=clock_timestamp();
 observed timestamptz;
 deadline timestamptz;
 reset_at timestamptz;
begin
 if p_run is distinct from '@@run@@' then return false;end if;
 select * into strict q from island_account_draft.quota_guard where singleton for update;
 if p_op='close' then
  update island_account_draft.realtime_gate set enabled=false where singleton;
  update island_account_draft.server_hint_gate set enabled=false where singleton;
  update island_account_draft.quota_guard set enabled=false,end_at=least(end_at,t) where singleton;
  return true;
 end if;
 if p_op='settled' then
  return not q.enabled
   and (select enabled from island_account_draft.realtime_gate where singleton) is false
   and (select enabled from island_account_draft.server_hint_gate where singleton) is false
   and not exists(select from island_account_draft.leases)
   and not exists(select from island_account_draft.sessions where not revoked)
   and (select count(*) from island_account_draft.sessions)=(select attempts from island_account_draft.login_gate where singleton)
   and (select count(*) from island_account_draft.sessions)<=3;
 end if;
 if p_op is distinct from 'start' or q.mode<>'closed' or q.enabled or q.end_at is null
  or q.reads+q.moves+q.grants+q.auth_checks+q.messages<>0 or q.reserve_margin<>100000
  or p_observed is null or p_reset is null or p_left is null or p_left not between 100040 and 2000000
  or (select enabled from island_account_draft.realtime_gate where singleton) is distinct from false
  or (select enabled from island_account_draft.server_hint_gate where singleton) is distinct from false
  or exists(select from island_account_draft.sessions) or exists(select from island_account_draft.leases)
  or exists(select from island_account_draft.realtime_grants) or exists(select from island_account_draft.login_buckets)
  or exists(select from island_account_draft.movement_checkpoint) or exists(select from island_account_draft.server_hint_ticket)
  or (select attempts from island_account_draft.login_gate where singleton) is distinct from 0
  or (select encode(sha256(convert_to(string_agg(login_id||account_id::text,',' order by login_id),'UTF8')),'hex')
      from island_account_draft.accounts where enabled and generation=0) is distinct from '@@digest@@'
  then return false; end if;
 observed:=to_timestamp(p_observed/1000.0);
 reset_at:=to_timestamp(p_reset/1000.0);
 deadline:=least(observed+interval '10 minutes',reset_at,q.end_at);
 if observed>t or deadline<t+interval '60 seconds' or reset_at>observed+interval '32 days' then return false;end if;
 update island_account_draft.quota_guard set enabled=true,mode='verified-preview',provider_observed_at=observed,
  provider_reset_at=reset_at,provider_remaining=p_left,end_at=deadline,
  read_limit=5,grant_limit=3,move_limit=6,auth_limit=14,message_limit=29 where singleton;
 update island_account_draft.realtime_gate set enabled=true where singleton;
 update island_account_draft.server_hint_gate set enabled=true where singleton;
 if public.island_account_scene_access_draft(null) is distinct from true then raise insufficient_privilege;end if;
 return true;
end
