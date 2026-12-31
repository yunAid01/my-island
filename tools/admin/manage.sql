-- 관리실의 데이터베이스 보기와 관리. schema.sql 다음에 실행한다. 여러 번 실행해도 안전하다.
-- 편지 내용, 사진 그림과 글, 비밀번호 해시, 접속 번호는 어느 함수도 내보내지 않는다.
begin;
-- 저장을 바꾸기 직전 모습. 최근 60개.
create table if not exists island_admin.changes(
 id bigint generated always as identity primary key,scope text not null,at timestamptz not null default now(),
 doc text not null,what text not null check(what in ('edit','reset','undo')),detail text not null default '' check(length(detail)<=200),
 revision bigint not null,state jsonb
);
alter table island_admin.changes enable row level security;
revoke all on island_admin.changes from public,anon,authenticated;

-- 볼 수 있는 표와 칸은 여기 적힌 것뿐이다. $1 은 저장 구역.
create or replace function island_admin.shelf(name text) returns text language sql immutable set search_path='' as $$
 select case name
  when 'docs' then 'select d.id,d.revision,octet_length(d.state::text) bytes,d.saved_at at from island_four.docs d where d.scope=$1'
  when 'history' then 'select h.id,h.day::timestamptz at,h.revision,octet_length(h.state::text) bytes from island_four.history h where h.scope=$1'
  when 'members' then 'select m.world,m.seat,m.account,a.login,null::timestamptz at from island_four.members m join island_four.accounts a on a.account=m.account where $1 is not null'
  when 'sessions' then 'select s.account,s.world,s.started at from island_four.sessions s where s.scope=$1'
  when 'attempts' then 'select t.login account,t.tries,t.since at from island_four.attempts t where t.scope=$1'
  when 'photos' then 'select p.world,p.account,p.place,p.hung,p.home,length(p.image)+length(p.thumb) bytes,p.saved_at at from island_four.photos p where p.scope=$1'
  when 'presence' then 'select p.account,p.world,p.device,p.seen_at at from island_admin.presence p where p.scope=$1'
  when 'errors' then 'select e.source,e.message,e.place,e.build,e.account,e.world,e.device,e.times,e.last_at at,e.resolved_at from island_admin.errors e where e.scope=$1'
  when 'events' then 'select e.id,e.kind,e.account,e.world,e.detail,e.at from island_admin.events e where e.scope=$1'
  when 'backups' then 'select b.id,b.kind,b.docs,b.bytes,b.at from island_admin.backups b where b.scope=$1'
  when 'changes' then 'select c.id,c.doc,c.what,c.detail,c.revision,c.at from island_admin.changes c where c.scope=$1'
  when 'old' then 'select ''slot-''||p.role_id id,p.revision,octet_length(p.state::text) bytes,p.saved_at at from island_private.profiles p where p.scope=$1'
 end
$$;
create or replace function island_admin.real_name(name text) returns text language sql immutable set search_path='' as $$
 select case when name in ('docs','history','members','sessions','attempts','photos') then 'island_four.' when name='old' then 'island_private.' else 'island_admin.' end||case name when 'old' then 'profiles' else name end
$$;
revoke all on function island_admin.shelf(text),island_admin.real_name(text) from public,anon,authenticated;

create or replace function public.island_admin_tables_v1(access_key text) returns jsonb language plpgsql security definer set search_path='' as $$
declare env text:=island_four.scope_of(access_key); item text; n bigint; result jsonb:='[]';
begin
 foreach item in array array['docs','history','members','sessions','attempts','photos','presence','events','errors','backups','changes','old'] loop
  if to_regclass(island_admin.real_name(item)) is null then continue; end if;
  execute 'select count(*) from ('||island_admin.shelf(item)||') x' into n using env;
  result:=result||jsonb_build_object('name',item,'rows',n,'bytes',pg_total_relation_size(to_regclass(island_admin.real_name(item))));
 end loop;
 return result;
end $$;

create or replace function public.island_admin_rows_v1(access_key text,name text,find text,skip int) returns jsonb language plpgsql security definer set search_path='' as $$
declare env text:=island_four.scope_of(access_key); source text:=island_admin.shelf(name); n bigint; result jsonb; want text:=lower(coalesce(find,''));
begin
 if source is null or skip is null or skip<0 or length(want)>60 or to_regclass(island_admin.real_name(name)) is null then raise invalid_parameter_value; end if;
 source:='('||source||') x where $2='''' or strpos(lower(to_jsonb(x)::text),$2)>0';
 execute 'select count(*) from '||source into n using env,want;
 execute 'select coalesce(jsonb_agg(to_jsonb(y)),''[]'') from (select x.* from '||source||' order by x.at desc nulls last,case when to_jsonb(x)->>''id''~''^[0-9]+$'' then (to_jsonb(x)->>''id'')::bigint end desc nulls last,to_jsonb(x)::text limit 50 offset $3) y' into result using env,want,skip;
 return jsonb_build_object('total',n,'rows',result);
end $$;

-- 저장 하나의 내용. 편지 문서는 언제 바뀌었는지만 알려 준다. change 를 주면 바꾸기 직전 모습.
create or replace function public.island_admin_doc_v1(access_key text,doc_id text,change_id bigint) returns jsonb language plpgsql security definer set search_path='' as $$
declare env text:=island_four.scope_of(access_key); result jsonb;
begin
 if change_id is not null then
  select jsonb_build_object('id',c.doc,'revision',c.revision,'state',c.state) into result from island_admin.changes c where c.scope=env and c.id=change_id;
 else
  select jsonb_build_object('id',d.id,'revision',d.revision,'saved',d.saved_at,'state',case when d.id~'^w/[a-z]+/mail-' then null else d.state end,'private',d.id~'^w/[a-z]+/mail-')
   into result from island_four.docs d where d.scope=env and d.id=doc_id;
 end if;
 return coalesce(result,'{"missing":true}'::jsonb);
end $$;

-- before: 이 번호보다 앞선 기록부터. kinds 가 비면 전부.
create or replace function public.island_admin_log_v1(access_key text,kinds jsonb,only_account text,only_world text,find text,before bigint) returns jsonb language plpgsql security definer set search_path='' as $$
declare env text:=island_four.scope_of(access_key);
begin
 return (select coalesce(jsonb_agg(to_jsonb(x) order by x.id desc),'[]') from
  (select e.id,e.at,e.kind,e.account,e.world,e.detail from island_admin.events e where e.scope=env
   and (before is null or e.id<before) and (coalesce(jsonb_array_length(kinds),0)=0 or kinds ? e.kind)
   and (only_account is null or e.account=only_account) and (only_world is null or e.world=only_world)
   and (coalesce(find,'')='' or strpos(lower(e.detail),lower(find))>0) order by e.id desc limit 100) x);
end $$;

-- act: 'edit'|'undo' {id,expected,state,detail} 'reset' {id,expected} 'kick' {account} 'unlock' {account}
-- 개인 저장만 바꾸며, 바꾸기 직전 모습을 먼저 남기고 그 사람의 접속을 끝낸다.
create or replace function public.island_admin_change_v1(access_key text,act text,arg jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare env text:=island_four.scope_of(access_key); doc text:=arg->>'id'; want bigint:=(arg->>'expected')::bigint; place text; who text; old island_four.docs%rowtype; made bigint;
begin
 if act='kick' then
  delete from island_four.sessions s where s.scope=env and s.account=arg->>'account';
  if found then perform island_admin.log(env,'kick',arg->>'account',null,''); end if;
  return jsonb_build_object('ok',found);
 elsif act='unlock' then
  delete from island_four.attempts t using island_four.accounts a where a.account=arg->>'account' and t.scope=env and t.login=a.login;
  perform island_admin.log(env,'unlock',arg->>'account',null,'');
  return '{"ok":true}'::jsonb;
 elsif act not in ('edit','undo','reset') or act is null then raise invalid_parameter_value;
 end if;
 place:=split_part(doc,'/',2);who:=split_part(doc,'/',3);
 if doc is distinct from 'e/'||place||'/'||who or want is null or not exists(select 1 from island_four.members m where m.world=place and m.account=who) then raise invalid_parameter_value; end if;
 if act<>'reset' and jsonb_typeof(arg->'state') is distinct from 'object' then raise invalid_parameter_value; end if;
 delete from island_four.sessions s where s.scope=env and s.account=who and s.world=place;
 select * into old from island_four.docs d where d.scope=env and d.id=doc for update;
 if coalesce(old.revision,0)<>want or (old.revision is null and act<>'undo') then raise serialization_failure; end if;
 insert into island_admin.changes(scope,doc,what,detail,revision,state) values(env,doc,act,left(coalesce(arg->>'detail',''),200),want,old.state) returning id into made;
 delete from island_admin.changes c where c.scope=env and c.id<=(select x.id from island_admin.changes x where x.scope=env order by x.id desc offset 60 limit 1);
 if act='reset' then delete from island_four.docs d where d.scope=env and d.id=doc;
 elsif want=0 then insert into island_four.docs(scope,id,revision,state) values(env,doc,1,arg->'state');
 else update island_four.docs d set revision=want+1,state=arg->'state',saved_at=now() where d.scope=env and d.id=doc;
 end if;
 perform island_admin.log(env,act,who,place,arg->>'detail');
 return jsonb_build_object('ok',true,'change',made);
exception when serialization_failure or unique_violation then return '{"conflict":true}'::jsonb;
end $$;
revoke all on function public.island_admin_tables_v1(text),public.island_admin_rows_v1(text,text,text,int),public.island_admin_doc_v1(text,text,bigint),
 public.island_admin_log_v1(text,jsonb,text,text,text,bigint),public.island_admin_change_v1(text,text,jsonb) from public,anon,authenticated;
grant execute on function public.island_admin_tables_v1(text),public.island_admin_rows_v1(text,text,text,int),public.island_admin_doc_v1(text,text,bigint),
 public.island_admin_log_v1(text,jsonb,text,text,text,bigint),public.island_admin_change_v1(text,text,jsonb) to anon;
notify pgrst,'reload schema';
commit;
-- 정상이면 결과가 8 로 나온다.
select count(*) as tables from information_schema.tables where table_schema='island_admin';
