-- PL/pgSQL fragment for prepare.mjs. Run under locks, before and after each write.
 populated:=phase<>'empty';
 opened:=phase IN ('ready','released','running');
 settled:=phase IN ('closed','released');
 IF (SELECT count(*) FROM island_account_draft.worlds)<>4
  OR (SELECT count(*) FROM island_account_draft.world_state)<>4
  OR (SELECT count(*) FROM island_account_draft.world_state WHERE revision=0 AND state='{}')<>4
  OR (SELECT count(*) FROM island_account_draft.roster_accounts)<>9
  OR (SELECT count(*) FROM island_account_draft.roster)<>15
  OR (SELECT count(*) FROM jsonb_to_recordset(seats) x(world text,member text,capacity smallint,seat smallint)
      JOIN island_account_draft.roster r ON (r.world_id,r.member_key,r.seat)=(x.world,x.member,x.seat)
      JOIN island_account_draft.worlds w ON (w.world_id,w.capacity)=(x.world,x.capacity))<>15
  THEN RAISE EXCEPTION 'STOP baseline'; END IF;
 IF (SELECT count(*) FROM island_account_draft.accounts)<>9*populated::int
  OR (SELECT count(*) FROM island_account_draft.memberships)<>15*populated::int
  OR (SELECT count(*) FROM island_account_draft.personal_progress)<>9*populated::int
  OR (SELECT count(*) FROM island_account_draft.estates)<>15*populated::int
  OR EXISTS (SELECT FROM island_account_draft.accounts WHERE enabled<>opened)
  OR EXISTS (SELECT FROM island_account_draft.memberships WHERE enabled<>opened)
  OR EXISTS (SELECT FROM island_account_draft.worlds WHERE enabled<>opened)
  OR public.island_account_readiness_draft() IS DISTINCT FROM jsonb_build_object(
    'accounts',9*opened::int,'memberships',15*opened::int,'worlds',4*opened::int,'provisioned',opened,'gameReady',false)
  THEN RAISE EXCEPTION 'STOP shape'; END IF;
 IF populated AND ((SELECT count(*) FROM jsonb_to_recordset(people) x(id uuid,member text,login text,check_hash text)
    JOIN island_account_draft.accounts a ON (a.account_id,a.member_key,a.login_id)=(x.id,x.member,x.login)
     AND encode(sha256(a.salt||a.password_hash),'hex')=x.check_hash)<>9
  OR (SELECT count(*) FROM jsonb_to_recordset(seats) x(world text,id uuid,member text,capacity smallint,seat smallint)
    JOIN island_account_draft.memberships m ON (m.world_id,m.account_id,m.member_key,m.capacity,m.seat)
     =(x.world,x.id,x.member,x.capacity,x.seat))<>15) THEN RAISE EXCEPTION 'STOP identity'; END IF;
 -- Closing only disables this exact roster. Changed saves must still block deletion.
 IF phase NOT IN ('running','frozen') THEN
 IF EXISTS (SELECT FROM island_account_draft.personal_progress WHERE revision<>1 OR state<>starter)
  OR EXISTS (SELECT FROM island_account_draft.estates e JOIN island_account_draft.memberships m USING(world_id,account_id)
             WHERE e.revision<>1 OR e.state IS DISTINCT FROM homes->(m.seat%2))
  OR EXISTS (SELECT FROM island_account_draft.receipts) THEN RAISE EXCEPTION 'STOP profiles'; END IF;
 IF EXISTS (SELECT FROM island_account_draft.leases WHERE NOT settled OR until_at>clock_timestamp())
  OR EXISTS (SELECT FROM island_account_draft.sessions s JOIN island_account_draft.memberships m USING(world_id,account_id)
    WHERE NOT settled OR (NOT s.revoked AND s.expires_at>clock_timestamp())
      OR (m.world_id,m.seat) NOT IN (('dkrc',0),('dkrc',1),('janghowon',2)))
  OR EXISTS (SELECT FROM island_account_draft.sessions GROUP BY account_id HAVING count(*)>1)
  OR EXISTS (SELECT FROM island_account_draft.accounts a WHERE generation>1 OR generation>
       (SELECT count(*) FROM island_account_draft.sessions s WHERE s.account_id=a.account_id))
  OR EXISTS (SELECT FROM island_account_draft.realtime_grants WHERE NOT settled OR NOT extended
        OR expires_epoch+2>extract(epoch FROM clock_timestamp()))
  OR (phase='released' AND ((SELECT count(*) FROM island_account_draft.sessions WHERE revoked)<>3
      OR EXISTS (SELECT FROM island_account_draft.leases)
      OR (SELECT count(*) FROM island_account_draft.accounts WHERE generation=1)<>3))
  THEN RAISE EXCEPTION 'STOP sessions'; END IF;
 SELECT attempts,until_at INTO STRICT spent,deadline FROM island_account_draft.login_gate WHERE singleton;
 IF spent>3 OR (NOT settled AND spent<>0)
  OR EXISTS (SELECT FROM island_account_draft.login_buckets b WHERE
      (kind='account' AND (attempts<>1 OR NOT EXISTS
        (SELECT FROM island_account_draft.sessions s WHERE s.account_id::text=b.subject AND s.account_id=ANY(ids))))
      OR (kind='client' AND subject!~'^[0-9a-f]{64}$') OR kind NOT IN ('client','account'))
  OR (SELECT coalesce(sum(attempts),0) FROM island_account_draft.login_buckets WHERE kind='account')<>spent
  OR (SELECT coalesce(sum(attempts),0) FROM island_account_draft.login_buckets WHERE kind='client')<>spent
  OR spent<>(SELECT count(*) FROM island_account_draft.sessions)
  THEN RAISE EXCEPTION 'STOP traffic'; END IF;
 IF extended THEN
  IF (SELECT enabled FROM island_account_draft.server_hint_gate WHERE singleton) IS DISTINCT FROM false
    OR NOT EXISTS (SELECT FROM island_account_draft.quota_guard WHERE singleton AND NOT enabled
     AND mode IN ('closed','verified-preview') AND reads<=10 AND grants<=6 AND moves<=8 AND messages<=40 AND auth_checks<=30
     AND (NOT preparing OR (mode='closed' AND reads+grants+moves+messages+auth_checks=0)))
    OR EXISTS (SELECT FROM island_account_draft.server_hint_ticket t WHERE NOT settled OR t.expires_at>clock_timestamp()
       OR NOT EXISTS (SELECT FROM island_account_draft.sessions s WHERE (s.nonce,s.account_id)=(t.nonce,t.account_id)))
    OR EXISTS (SELECT FROM island_account_draft.movement_checkpoint c WHERE NOT settled
       OR NOT EXISTS (SELECT FROM island_account_draft.sessions s WHERE (s.nonce,s.account_id)=(c.nonce,c.account_id)))
   THEN RAISE EXCEPTION 'STOP mediated'; END IF;
 END IF;
 END IF;
