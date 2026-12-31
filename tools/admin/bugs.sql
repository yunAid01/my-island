-- 버그 신고함. schema.sql, manage.sql 다음에 실행한다. 여러 번 실행해도 안전하다.
begin;
-- act: 'send' {account,world,part,message,place,build,device} 'mine' {account} 'state' {id,state}
create or replace function public.island_admin_bug_v1(access_key text,act text,arg jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare env text:=island_four.scope_of(access_key); who text:=arg->>'account'; place text:=arg->>'world'; seen island_admin.reports%rowtype;
begin
 if act='send' then
  if not exists(select 1 from island_four.members m where m.world=place and m.account=who) then raise invalid_parameter_value; end if;
  -- 한 사람의 신고는 차례로 처리해서 한 시간 10번 한도를 함께 넘지 못하게 한다.
  perform pg_advisory_xact_lock(hashtextextended(env||'/bug/'||who,0));
  -- 두 번 눌린 같은 신고는 한 번만 남긴다.
  if exists(select 1 from island_admin.reports r where r.scope=env and r.account=who and r.message=arg->>'message' and r.at>now()-interval '10 minutes') then return '{"ok":true}'::jsonb; end if;
  if (select count(*) from island_admin.reports r where r.scope=env and r.account=who and r.at>now()-interval '1 hour')>=10 then return '{"ok":false}'::jsonb; end if;
  insert into island_admin.reports(scope,account,world,part,message,place,build,device)
   values(env,who,place,arg->>'part',arg->>'message',left(coalesce(arg->>'place',''),60),left(coalesce(arg->>'build',''),20),left(coalesce(arg->>'device',''),20));
  delete from island_admin.reports r where r.scope=env and r.id in
   (select x.id from island_admin.reports x where x.scope=env order by x.state='fixed',x.id desc offset 500);
  perform island_admin.log(env,'bug',who,place,'');
  return '{"ok":true}'::jsonb;
 elsif act='mine' then
  return (select coalesce(jsonb_agg(to_jsonb(x) order by x.id desc),'[]') from
   (select r.id,r.at,r.part,r.message,r.state from island_admin.reports r where r.scope=env and r.account=who order by r.id desc limit 5) x);
 elsif act='state' then
  update island_admin.reports r set state=arg->>'state',state_at=now() where r.scope=env and r.id=(arg->>'id')::bigint returning * into seen;
  if seen.id is null then return '{"ok":false}'::jsonb; end if;
  perform island_admin.log(env,'bug-state',seen.account,seen.world,case seen.state when 'new' then '새 신고' when 'looking' then '보는 중' else '고쳤어요' end);
  return '{"ok":true}'::jsonb;
 end if;
 raise invalid_parameter_value;
end $$;
revoke all on function public.island_admin_bug_v1(text,text,jsonb) from public,anon,authenticated;
grant execute on function public.island_admin_bug_v1(text,text,jsonb) to anon;
notify pgrst,'reload schema';
commit;
-- 정상이면 결과가 8 로 나온다.
select count(*) as tables from information_schema.tables where table_schema='island_admin';
