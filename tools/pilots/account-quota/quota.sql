-- DRAFT ONLY: independent bounded preview allocation, not provider billing.
-- Installed closed. Administrator may configure one reviewed test window;
-- no automatic refill/reset, no browser write/grant, no legacy changes.
create table island_account_draft.quota_guard (
 singleton boolean primary key default true check(singleton),
 enabled boolean not null default false,
 mode text not null default 'closed' check(mode in ('closed','synthetic','verified-preview')),
 end_at timestamptz,
 provider_observed_at timestamptz,
 provider_reset_at timestamptz,
 provider_remaining bigint check(provider_remaining between 0 and 2000000),
 reserve_margin bigint not null default 100000 check(reserve_margin between 100000 and 2000000),
 read_limit integer not null default 0 check(read_limit between 0 and 5000),
 grant_limit integer not null default 0 check(grant_limit between 0 and 500),
 move_limit integer not null default 0 check(move_limit between 0 and 2000),
 message_limit integer not null default 0 check(message_limit between 0 and 5000),
 auth_limit integer not null default 0 check(auth_limit between 0 and 2500),
 reads integer not null default 0 check(reads>=0),
 grants integer not null default 0 check(grants>=0),
 moves integer not null default 0 check(moves>=0),
 messages integer not null default 0 check(messages>=0),
 auth_checks integer not null default 0 check(auth_checks>=0)
);
alter table island_account_draft.quota_guard enable row level security;
revoke all on island_account_draft.quota_guard from public,anon,authenticated,service_role;
insert into island_account_draft.quota_guard default values;

-- Server clock and explicit operator snapshot only. "Ready" means a small
-- local allocation remains, not that the organization's actual meter is live.
create function island_account_draft.quota_state(q island_account_draft.quota_guard,t timestamptz)
returns text language sql stable security definer set search_path='' as $$
 select case
 when not q.enabled or q.mode='closed' then 'closed'
 when q.end_at is null or q.end_at<=t or q.end_at>t+interval '15 minutes' then 'expired'
 when q.mode='verified-preview' and
 (q.provider_observed_at is null or q.provider_reset_at is null or q.provider_remaining is null) then 'unknown'
 when q.mode='verified-preview' and
 (q.provider_observed_at>t or q.provider_observed_at+interval '15 minutes'<=t or
 q.provider_reset_at<=t or q.end_at>least(q.provider_reset_at,q.provider_observed_at+interval '15 minutes')) then 'stale'
 when q.mode='verified-preview' and q.provider_remaining<q.reserve_margin+q.message_limit then 'headroom'
 else 'ready' end
$$;
revoke all on function island_account_draft.quota_state(island_account_draft.quota_guard,timestamptz) from public,anon,authenticated,service_role;

create function public.island_account_quota_reserve_draft(p_nonce uuid,p_world text,p_seat smallint,p_generation bigint,p_kind text,p_mode text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s island_account_draft.sessions%rowtype; q island_account_draft.quota_guard%rowtype;
 cap smallint; state text; dr integer:=0; dg integer:=0; dm integer:=0; dmsg integer:=0; da integer:=0;
begin
 if p_kind is null or p_kind not in ('read','grant','move') or p_mode is null or p_mode not in ('synthetic','verified-preview') then raise invalid_parameter_value;end if;
 s:=island_account_draft.active_session(p_nonce);
 select m.capacity into cap from island_account_draft.memberships m
 join island_account_draft.leases l using(account_id,world_id,seat)
 where m.account_id=s.account_id and m.world_id=s.world_id and s.world_id=p_world and m.seat=p_seat
 and l.nonce=p_nonce and l.generation=p_generation and l.until_at>clock_timestamp();
 if not found then raise insufficient_privilege;end if;
 -- Global lock serializes every reservation across stateless workers.
 select * into q from island_account_draft.quota_guard where singleton for update;
 if not found or q.mode<>p_mode then return '{"allowed":false,"reason":"closed"}'::jsonb;end if;
 state:=island_account_draft.quota_state(q,clock_timestamp());
 if state<>'ready' then return jsonb_build_object('allowed',false,'reason',state);end if;
 -- All move calls cost worst-case fanout, even start, retry or eventual
 -- rejection. A grant conservatively accounts for all channel RLS checks.
 case p_kind when 'read' then dr:=1;when 'grant' then dg:=1;da:=cap;when 'move' then dm:=1;dmsg:=cap;end case;
 if q.reads+dr>q.read_limit or q.grants+dg>q.grant_limit or q.moves+dm>q.move_limit or
 q.messages+dmsg>q.message_limit or q.auth_checks+da>q.auth_limit then return '{"allowed":false,"reason":"budget"}'::jsonb;end if;
 update island_account_draft.quota_guard set reads=reads+dr,grants=grants+dg,moves=moves+dm,messages=messages+dmsg,auth_checks=auth_checks+da where singleton;
 return jsonb_build_object('allowed',true,'mode',p_mode,'kind',p_kind,'reservedMessages',dmsg,'reservedAuth',da);
end
$$;
revoke all on function public.island_account_quota_reserve_draft(uuid,text,smallint,bigint,text,text) from public,anon,authenticated,service_role;
grant execute on function public.island_account_quota_reserve_draft(uuid,text,smallint,bigint,text,text) to service_role;

-- Read-only service operator diagnostic. No account IDs, tokens, secrets
-- or profile state, and no mutation or reset RPC.
create function public.island_account_quota_status_draft()
returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('state',island_account_draft.quota_state(q,clock_timestamp()),'mode',mode,'windowEnd',end_at,
 'providerObservedAt',provider_observed_at,'providerResetAt',provider_reset_at,'providerRemaining',provider_remaining,'reserveMargin',reserve_margin,
 'used',jsonb_build_object('reads',reads,'grants',grants,'moves',moves,'messages',messages,'authChecks',auth_checks),
 'limits',jsonb_build_object('reads',read_limit,'grants',grant_limit,'moves',move_limit,'messages',message_limit,'authChecks',auth_limit),
 'providerLive',false,'gameReady',false)
 from island_account_draft.quota_guard q where singleton
$$;
revoke all on function public.island_account_quota_status_draft() from public,anon,authenticated,service_role;
grant execute on function public.island_account_quota_status_draft() to service_role;
