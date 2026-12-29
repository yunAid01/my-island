-- 꾸익섬 4개 월드. 새 스키마만 추가하며 기존 표와 저장은 읽거나 바꾸지 않는다.
-- 규칙은 게임 서버에 있고, 여기는 로그인 자료와 문서를 원자적으로 보관만 한다.
create schema island_four;
revoke all on schema island_four from public,anon,authenticated;
create table island_four.accounts(
 account text primary key check(account~'^[a-z]{1,24}$'),login text not null unique check(login~'^[a-z0-9_-]{1,24}$'),
 salt text not null check(salt~'^[0-9a-f]{32}$'),hash text not null check(hash~'^[0-9a-f]{128}$')
);
create table island_four.members(
 world text not null check(world in ('dkrc','janghowon','healing','boksul')),seat int not null check(seat between 0 and 4),
 account text not null references island_four.accounts(account),primary key(world,seat),unique(world,account)
);
-- 한 계정은 한 곳에서만 접속한다. 새로 로그인하면 앞의 접속이 끝난다.
create table island_four.sessions(
 scope text not null references island_private.save_keys(scope),account text not null references island_four.accounts(account),
 session uuid not null,world text not null,started timestamptz not null default now(),
 primary key(scope,account),foreign key(world,account) references island_four.members(world,account)
);
create table island_four.docs(
 scope text not null references island_private.save_keys(scope),id text not null check(length(id)<=80),
 revision bigint not null check(revision between 1 and 9007199254740991),
 state jsonb not null check(jsonb_typeof(state)='object' and octet_length(state::text)<=196608),
 saved_at timestamptz not null default now(),primary key(scope,id)
);
-- 하루에 한 번, 그날 처음 바뀌기 전 모습을 남긴다. 문서마다 최근 7일.
create table island_four.history(
 scope text not null,id text not null,day date not null,revision bigint not null,state jsonb not null,primary key(scope,id,day)
);
create table island_four.attempts(
 scope text not null,login text not null check(length(login)<=24),tries int not null,since timestamptz not null,primary key(scope,login)
);
alter table island_four.accounts enable row level security;
alter table island_four.members enable row level security;
alter table island_four.sessions enable row level security;
alter table island_four.docs enable row level security;
alter table island_four.history enable row level security;
alter table island_four.attempts enable row level security;
revoke all on all tables in schema island_four from public,anon,authenticated;

create function island_four.scope_of(access_key text) returns text language plpgsql stable security definer set search_path='' as $$
declare env text;
begin
 select k.scope into env from island_private.save_keys k where k.fingerprint=sha256(convert_to(access_key,'UTF8'));
 if env is null then raise insufficient_privilege; end if;
 return env;
end $$;
revoke all on function island_four.scope_of(text) from public,anon,authenticated;

create function public.island_four_ready_v1(access_key text) returns jsonb language plpgsql security definer set search_path='' as $$
begin
 perform island_four.scope_of(access_key);
 return jsonb_build_object('version',1,'accounts',(select count(*) from island_four.accounts),
  'members',(select jsonb_object_agg(w.world,w.people) from (select m.world,jsonb_agg(m.account order by m.seat) people from island_four.members m group by m.world) w));
end $$;

-- 비밀번호 확인 전 단계. 틀린 시도만 쌓이고, 성공하면 enter 에서 지워진다.
create function public.island_four_login_v1(access_key text,login_id text,world_id text) returns jsonb language plpgsql security definer set search_path='' as $$
declare env text:=island_four.scope_of(access_key); used int; found jsonb;
begin
 if login_id is null or login_id!~'^[a-z0-9_-]{1,24}$' then raise invalid_parameter_value; end if;
 select jsonb_build_object('account',a.account,'seat',m.seat,'salt',a.salt,'hash',a.hash) into found
  from island_four.accounts a join island_four.members m on m.account=a.account and m.world=world_id where a.login=login_id;
 -- 없는 아이디는 기록을 남기지 않아 표가 불어나지 않는다.
 if found is null then return '{"account":null}'::jsonb; end if;
 insert into island_four.attempts as t(scope,login,tries,since) values(env,login_id,1,now())
  on conflict(scope,login) do update set tries=case when t.since<now()-interval '10 minutes' then 1 else least(t.tries+1,1000) end,
   since=case when t.since<now()-interval '10 minutes' then now() else t.since end returning tries into used;
 if used>20 then return '{"blocked":true}'::jsonb; end if;
 return found;
end $$;

create function public.island_four_enter_v1(access_key text,member_account text,world_id text,session_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare env text:=island_four.scope_of(access_key); place int;
begin
 select m.seat into place from island_four.members m where m.world=world_id and m.account=member_account;
 if place is null or session_id is null then raise insufficient_privilege; end if;
 insert into island_four.sessions as s(scope,account,session,world) values(env,member_account,session_id,world_id)
  on conflict(scope,account) do update set session=excluded.session,world=excluded.world,started=now();
 delete from island_four.attempts t using island_four.accounts a where a.account=member_account and t.scope=env and t.login=a.login;
 return jsonb_build_object('ok',true,'seat',place);
end $$;

-- reads: [{"id","peek"?,"path"?}], writes: [{"id","expected","state"}]. 쓰기는 모두 되거나 모두 안 된다.
create function public.island_four_docs_v1(access_key text,member_account text,world_id text,session_id uuid,reads jsonb,writes jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare env text:=island_four.scope_of(access_key); item jsonb; doc text; old island_four.docs%rowtype; want bigint; result jsonb:='{}';
 mine text:='a/'||member_account; house text:='e/'||world_id||'/'||member_account;
begin
 if jsonb_typeof(reads) is distinct from 'array' or jsonb_typeof(writes) is distinct from 'array' or jsonb_array_length(reads)>12 or jsonb_array_length(writes)>6 then raise invalid_parameter_value; end if;
 if jsonb_array_length(writes)>0 then
  -- 다른 기기 로그인과 겹쳐도 앞 접속의 늦은 저장이 끼어들지 못한다.
  perform 1 from island_four.sessions s where s.scope=env and s.account=member_account and s.world=world_id and s.session=session_id for share;
 else
  perform 1 from island_four.sessions s where s.scope=env and s.account=member_account and s.world=world_id and s.session=session_id;
 end if;
 if not found then return '{"error":"session"}'::jsonb; end if;
 for item in select v from jsonb_array_elements(writes) v order by v->>'id' loop
  doc:=item->>'id';want:=(item->>'expected')::bigint;
  if doc is null or want is null or want<0 or jsonb_typeof(item->'state') is distinct from 'object' or
   not (doc=mine or doc=house or doc~('^w/'||world_id||'/[a-z0-9-]{1,24}$')) then raise insufficient_privilege; end if;
  if want=0 then
   insert into island_four.docs(scope,id,revision,state) values(env,doc,1,item->'state') on conflict do nothing;
   if not found then raise serialization_failure; end if;
  else
   select * into old from island_four.docs d where d.scope=env and d.id=doc for update;
   if not found or old.revision<>want then raise serialization_failure; end if;
   insert into island_four.history(scope,id,day,revision,state) values(env,doc,current_date,old.revision,old.state) on conflict do nothing;
   if found then delete from island_four.history h where h.scope=env and h.id=doc and h.day<current_date-7; end if;
   update island_four.docs d set revision=want+1,state=item->'state',saved_at=now() where d.scope=env and d.id=doc;
  end if;
 end loop;
 for item in select v from jsonb_array_elements(reads) v loop
  doc:=item->>'id';
  if doc is null or not (doc=mine or doc~('^[ew]/'||world_id||'/[a-z0-9-]{1,24}$')) then raise insufficient_privilege; end if;
  select * into old from island_four.docs d where d.scope=env and d.id=doc;
  result:=result||jsonb_build_object(doc,case when not found then '{"revision":0,"state":null}'::jsonb
   when item->'peek'='true'::jsonb then jsonb_build_object('revision',old.revision)
   when item ? 'path' then jsonb_build_object('revision',old.revision,'state',old.state#>array(select jsonb_array_elements_text(item->'path')))
   else jsonb_build_object('revision',old.revision,'state',old.state) end);
 end loop;
 return jsonb_build_object('docs',result);
exception when serialization_failure then return '{"conflict":true}'::jsonb;
end $$;
revoke all on function public.island_four_ready_v1(text),public.island_four_login_v1(text,text,text),public.island_four_enter_v1(text,text,text,uuid),
 public.island_four_docs_v1(text,text,text,uuid,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.island_four_ready_v1(text),public.island_four_login_v1(text,text,text),public.island_four_enter_v1(text,text,text,uuid),
 public.island_four_docs_v1(text,text,text,uuid,jsonb,jsonb) to anon;
