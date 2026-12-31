-- 관리실: 접속 현황, 오류 모음, 기록, 백업. 새 스키마만 추가하고 게임 저장 규칙은 바꾸지 않는다.
-- 여러 번 실행해도 안전하다. 비밀번호나 열쇠는 들어 있지 않다.
begin;
create schema if not exists island_admin;
revoke all on schema island_admin from public,anon,authenticated;
create table if not exists island_admin.presence(
 scope text not null,account text not null,world text not null,session uuid not null,device text not null default '',
 seen_at timestamptz not null default now(),primary key(scope,account)
);
create table if not exists island_admin.events(
 id bigint generated always as identity primary key,scope text not null,at timestamptz not null default now(),
 kind text not null check(length(kind)<=24),account text,world text,detail text not null default '' check(length(detail)<=200)
);
create index if not exists events_recent on island_admin.events(scope,id desc);
create table if not exists island_admin.errors(
 scope text not null,key text not null check(length(key)<=64),source text not null check(source in ('page','server')),
 message text not null check(length(message)<=300),place text not null default '' check(length(place)<=400),
 build text not null default '',account text,world text,device text not null default '',
 first_at timestamptz not null default now(),last_at timestamptz not null default now(),times int not null default 1,
 resolved_at timestamptz,primary key(scope,key)
);
create table if not exists island_admin.quota(
 scope text not null,account text not null,since timestamptz not null default now(),used int not null default 1,primary key(scope,account)
);
create table if not exists island_admin.backups(
 id bigint generated always as identity primary key,scope text not null,at timestamptz not null default now(),
 kind text not null check(kind in ('auto','manual','before')),day date not null default current_date,docs int not null default 0,bytes bigint not null default 0
);
create unique index if not exists backups_daily on island_admin.backups(scope,day) where kind='auto';
create table if not exists island_admin.backup_docs(
 backup bigint not null references island_admin.backups(id) on delete cascade,id text not null,revision bigint not null,
 state jsonb not null,primary key(backup,id)
);
create table if not exists island_admin.reports(
 id bigint generated always as identity primary key,scope text not null,at timestamptz not null default now(),
 account text not null,world text not null,part text not null check(length(part)<=12),message text not null check(length(message) between 2 and 500),
 place text not null default '',build text not null default '',device text not null default '',
 state text not null default 'new' check(state in ('new','looking','fixed')),state_at timestamptz
);
create index if not exists reports_recent on island_admin.reports(scope,account,at desc);
alter table island_admin.presence enable row level security;
alter table island_admin.events enable row level security;
alter table island_admin.errors enable row level security;
alter table island_admin.quota enable row level security;
alter table island_admin.backups enable row level security;
alter table island_admin.backup_docs enable row level security;
alter table island_admin.reports enable row level security;
revoke all on all tables in schema island_admin from public,anon,authenticated;

create or replace function island_admin.log(env text,what text,who text,place text,more text) returns void language plpgsql set search_path='' as $$
begin
 insert into island_admin.events(scope,kind,account,world,detail) values(env,what,who,place,left(coalesce(more,''),200));
 delete from island_admin.events e where e.scope=env and e.id<=(select x.id from island_admin.events x where x.scope=env order by x.id desc offset 5000 limit 1);
end $$;

-- 네 월드의 모든 문서를 한 순간의 모습으로 복사한다. 오래된 것은 종류별로 정리한다.
create or replace function island_admin.copy_all(env text,what text) returns bigint language plpgsql set search_path='' as $$
declare made bigint;
begin
 insert into island_admin.backups(scope,kind) values(env,what) on conflict do nothing returning id into made;
 if made is null then return null; end if;
 insert into island_admin.backup_docs(backup,id,revision,state) select made,d.id,d.revision,d.state from island_four.docs d where d.scope=env;
 update island_admin.backups b set docs=s.n,bytes=s.size from
  (select count(*) n,coalesce(sum(octet_length(x.state::text)),0) size from island_admin.backup_docs x where x.backup=made) s where b.id=made;
 delete from island_admin.backups b where b.scope=env and b.kind=what and b.id not in
  (select x.id from island_admin.backups x where x.scope=env and x.kind=what order by x.id desc limit case what when 'auto' then 14 else 10 end);
 return made;
end $$;
revoke all on function island_admin.log(text,text,text,text,text),island_admin.copy_all(text,text) from public,anon,authenticated;

-- 게임 서버가 남기는 짧은 기록. 실패해도 게임에는 영향이 없다.
create or replace function public.island_admin_note_v1(access_key text,note jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare env text:=island_four.scope_of(access_key); who text:=note->>'account'; place text:=note->>'world'; n int;
begin
 if note->>'kind'='seen' then
  insert into island_admin.presence as p(scope,account,world,session,device)
   select env,s.account,s.world,s.session,left(coalesce(note->>'device',''),20) from island_four.sessions s
   where s.scope=env and s.account=who and s.world=place and s.session=(note->>'session')::uuid
   on conflict(scope,account) do update set world=excluded.world,session=excluded.session,device=excluded.device,seen_at=now();
  -- 누군가 논 날에는 하루 한 번 저절로 백업한다. 백업이 안 돼도 접속 표시는 남는다.
  if found and not exists(select 1 from island_admin.backups b where b.scope=env and b.kind='auto' and b.day=current_date) then
   begin
    perform island_admin.copy_all(env,'auto');
   exception when others then perform island_admin.log(env,'backup-failed',null,null,sqlstate);
   end;
  end if;
 elsif note->>'kind'='error' then
  if who is not null then
   insert into island_admin.quota as q(scope,account) values(env,who) on conflict(scope,account) do update
    set used=case when q.since<now()-interval '1 hour' then 1 else least(q.used+1,1000) end,
     since=case when q.since<now()-interval '1 hour' then now() else q.since end returning used into n;
   if n>60 then return '{"ok":false}'::jsonb; end if;
  end if;
  insert into island_admin.errors as e(scope,key,source,message,place,build,account,world,device)
   values(env,note->>'key',note->>'source',left(note->>'message',300),left(coalesce(note->>'place',''),400),left(coalesce(note->>'build',''),20),who,place,left(coalesce(note->>'device',''),20))
   on conflict(scope,key) do update set times=least(e.times+1,1000000),last_at=now(),place=excluded.place,build=excluded.build,
    account=excluded.account,world=excluded.world,device=excluded.device;
  -- 로그에는 한 번 한 번이 따로 남는다.
  perform island_admin.log(env,'error',who,place,left(note->>'message',200));
  delete from island_admin.errors e where e.scope=env and e.key in
   (select x.key from island_admin.errors x where x.scope=env order by x.last_at desc offset 200);
 elsif note->>'kind' in ('enter','denied','admin-login','admin-denied') then
  perform island_admin.log(env,note->>'kind',who,place,note->>'device');
 else raise invalid_parameter_value;
 end if;
 return '{"ok":true}'::jsonb;
end $$;

create or replace function public.island_admin_overview_v1(access_key text) returns jsonb language plpgsql security definer set search_path='' as $$
declare env text:=island_four.scope_of(access_key);
begin
 return jsonb_build_object('now',now(),'database',pg_database_size(current_database()),
  'saves',(select coalesce(sum(octet_length(d.state::text)),0) from island_four.docs d where d.scope=env),
  'people',(select jsonb_agg(jsonb_build_object('world',m.world,'account',m.account,'seat',m.seat,'saved',d.saved_at,
    'seen',case when p.world=m.world then p.seen_at end,'since',case when p.world=m.world and s.session=p.session then s.started end,
    'device',case when p.world=m.world then p.device end,
    'online',coalesce(p.world=m.world and s.session=p.session and p.seen_at>now()-interval '75 seconds',false)) order by m.world,m.seat)
   from island_four.members m left join island_four.docs d on d.scope=env and d.id='e/'||m.world||'/'||m.account
   left join island_admin.presence p on p.scope=env and p.account=m.account left join island_four.sessions s on s.scope=env and s.account=m.account),
  'errors',(select coalesce(jsonb_agg(to_jsonb(x)-'scope' order by x.last_at desc),'[]') from
   (select * from island_admin.errors e where e.scope=env order by e.last_at desc limit 60) x),
  'events',(select coalesce(jsonb_agg(to_jsonb(x)-'scope' order by x.id desc),'[]') from
   (select * from island_admin.events e where e.scope=env order by e.id desc limit 80) x),
  'reports',(select coalesce(jsonb_agg(to_jsonb(x)-'scope' order by x.state='fixed',x.id desc),'[]') from
   (select * from island_admin.reports r where r.scope=env order by r.state='fixed',r.id desc limit 60) x),
  'backups',(select coalesce(jsonb_agg(to_jsonb(b)-'scope' order by b.id desc),'[]') from island_admin.backups b where b.scope=env));
end $$;

create or replace function public.island_admin_backup_docs_v1(access_key text,backup_id bigint,after_id text,only_world text,only_account text) returns jsonb language plpgsql security definer set search_path='' as $$
declare env text:=island_four.scope_of(access_key);
begin
 if not exists(select 1 from island_admin.backups b where b.id=backup_id and b.scope=env) then return '{"missing":true}'::jsonb; end if;
 return jsonb_build_object('docs',(select coalesce(jsonb_agg(jsonb_build_object('id',x.id,'revision',x.revision,'state',x.state) order by x.id),'[]') from
  (select * from island_admin.backup_docs d where d.backup=backup_id and d.id>after_id
   and (only_world is null or split_part(d.id,'/',2)=only_world)
   and (only_account is null or d.id='e/'||only_world||'/'||only_account) order by d.id limit 6) x));
end $$;

-- act: 'backup' | 'resolve' {key} | 'restore' {backup,world,account?}
create or replace function public.island_admin_act_v1(access_key text,act text,arg jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare env text:=island_four.scope_of(access_key); made bigint; n int; place text:=arg->>'world'; who text:=arg->>'account'; source bigint:=(arg->>'backup')::bigint; kept island_admin.backup_docs[];
begin
 if act='backup' then
  made:=island_admin.copy_all(env,'manual');
  perform island_admin.log(env,'backup',null,null,made::text);
  return jsonb_build_object('ok',true,'backup',made);
 elsif act='resolve' then
  update island_admin.errors e set resolved_at=now() where e.scope=env and e.key=arg->>'key';
  return jsonb_build_object('ok',found);
 elsif act='restore' then
  if place is null or not exists(select 1 from island_four.members m where m.world=place and (who is null or m.account=who)) then raise invalid_parameter_value; end if;
  if not exists(select 1 from island_admin.backups b join island_admin.backup_docs d on d.backup=b.id where b.id=source and b.scope=env
   and case when who is null then split_part(d.id,'/',2)=place else d.id='e/'||place||'/'||who end) then return '{"ok":false}'::jsonb; end if;
  -- 열려 있던 게임을 먼저 끝내야 늦은 저장이 되돌린 내용을 덮지 못한다.
  delete from island_four.sessions s where s.scope=env and s.world=place and (who is null or s.account=who);
  -- 직전 백업이 가장 오래된 백업을 밀어낼 수 있으니, 고른 백업을 먼저 손에 쥔다.
  select array_agg(d) into kept from island_admin.backup_docs d where d.backup=source
   and case when who is null then split_part(d.id,'/',2)=place else d.id='e/'||place||'/'||who end;
  made:=island_admin.copy_all(env,'before');
  insert into island_four.docs as t(scope,id,revision,state)
   select env,d.id,d.revision,d.state from unnest(kept) d
   on conflict(scope,id) do update set revision=t.revision+1,state=excluded.state,saved_at=now();
  get diagnostics n=row_count;
  perform island_admin.log(env,'restore',who,place,source::text);
  return jsonb_build_object('ok',true,'docs',n,'before',made);
 end if;
 raise invalid_parameter_value;
end $$;
revoke all on function public.island_admin_note_v1(text,jsonb),public.island_admin_overview_v1(text),
 public.island_admin_backup_docs_v1(text,bigint,text,text,text),public.island_admin_act_v1(text,text,jsonb) from public,anon,authenticated;
grant execute on function public.island_admin_note_v1(text,jsonb),public.island_admin_overview_v1(text),
 public.island_admin_backup_docs_v1(text,bigint,text,text,text),public.island_admin_act_v1(text,text,jsonb) to anon;
notify pgrst,'reload schema';
commit;
-- 정상이면 결과가 7 로 나온다.
select count(*) as tables from information_schema.tables where table_schema='island_admin';
