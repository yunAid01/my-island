-- DRAFT addendum. Instance-independent bounded login hashing budget.
-- No raw IP or unknown login string is retained. All operations serialize on
-- one tiny row (120 allowed expensive attempts per 5 minutes globally).
create table island_account_draft.login_gate (
 singleton boolean primary key check(singleton),
 until_at timestamptz not null,
 attempts integer not null check(attempts between 0 and 120)
);
insert into island_account_draft.login_gate values(true,'-infinity',0);
create table island_account_draft.login_buckets (
 kind text not null check(kind in ('account','client')),
 subject text not null check(length(subject)<=64),
 attempts integer not null check(attempts between 1 and 20),
 primary key(kind,subject)
);
alter table island_account_draft.login_gate enable row level security;
alter table island_account_draft.login_buckets enable row level security;
revoke all on island_account_draft.login_gate,island_account_draft.login_buckets from public,anon,authenticated,service_role;

create function public.island_account_login_attempt_draft(p_login text,p_client_hash text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare g island_account_draft.login_gate%rowtype;a island_account_draft.accounts%rowtype;
 t timestamptz;subject_id text;ac integer;cl integer;retry_seconds integer;
begin
 if p_login is null or p_login!~'^[a-z0-9_-]{1,24}$' or p_client_hash is null or p_client_hash!~'^[0-9a-f]{64}$' then raise invalid_parameter_value;end if;
 select * into g from island_account_draft.login_gate where singleton for update;
 if not found then raise insufficient_privilege;end if;
 t:=clock_timestamp();
 if g.until_at<=t then
  g.until_at:=t+interval '5 minutes';g.attempts:=0;
  delete from island_account_draft.login_buckets where kind in ('account','client');
  update island_account_draft.login_gate set until_at=g.until_at,attempts=0 where singleton;
 end if;
 retry_seconds:=greatest(1,ceil(extract(epoch from g.until_at-t))::int);
 if g.attempts>=120 then return jsonb_build_object('allowed',false,'retryAfter',retry_seconds);end if;
 select * into a from island_account_draft.accounts where login_id=p_login;
 -- Keep one shared unknown-login bucket, so fabricated IDs cannot grow rows.
 subject_id:=coalesce(a.account_id::text,'unknown');
 select attempts into ac from island_account_draft.login_buckets where kind='account' and subject=subject_id;
 select attempts into cl from island_account_draft.login_buckets where kind='client' and subject=p_client_hash;
 if coalesce(ac,0)>=5 or coalesce(cl,0)>=20 then return jsonb_build_object('allowed',false,'retryAfter',retry_seconds);end if;
 insert into island_account_draft.login_buckets values('account',subject_id,1),('client',p_client_hash,1)
 on conflict(kind,subject) do update set attempts=island_account_draft.login_buckets.attempts+1;
 update island_account_draft.login_gate set attempts=attempts+1 where singleton;
 if a.account_id is null or not a.enabled then return '{"allowed":true,"accountId":null,"salt":null,"hash":null}'::jsonb;end if;
 -- This output goes only to the trusted backend. Never return it to a browser.
 return jsonb_build_object('allowed',true,'accountId',a.account_id,'salt',encode(a.salt,'hex'),'hash',encode(a.password_hash,'hex'));
end;
$$;
revoke all on function public.island_account_login_attempt_draft(text,text) from public,anon,authenticated,service_role;
grant execute on function public.island_account_login_attempt_draft(text,text) to service_role;
