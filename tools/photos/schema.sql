-- 사진첩: 사진 한 장을 한 줄로 보관한다. 표와 함수 하나만 쓰고 기존 저장은 읽거나 바꾸지 않는다.
-- 게임 저장(docs)과 따로 두어 매일 백업이 사진만큼 커지지 않고, 지운 사진은 바로 사라진다.
-- 여러 번 실행해도 안전하다. 비밀번호나 열쇠는 들어 있지 않다.
begin;
create table if not exists island_four.photos(
 scope text not null references island_private.save_keys(scope),world text not null,account text not null,id uuid not null,
 taken bigint not null,place text not null check(place~'^[a-z]{1,16}$'),
 image text not null check(length(image) between 100 and 220000),thumb text not null check(length(thumb) between 100 and 32000),
 decor jsonb check(decor is null or (jsonb_typeof(decor)='object' and octet_length(decor::text)<=65536)),
 hung boolean not null default false,home boolean not null default false,saved_at timestamptz not null default now(),
 primary key(scope,world,account,id),foreign key(world,account) references island_four.members(world,account)
);
alter table island_four.photos enable row level security;
revoke all on island_four.photos from public,anon,authenticated;

-- 내 사진은 나만 보고 고친다. 사진관에 건 사진만 같은 월드 친구가 볼 수 있다.
create or replace function public.island_four_photos_v1(access_key text,member_account text,world_id text,session_id uuid,op text,arg jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare env text:=island_four.scope_of(access_key); pic uuid:=(arg->>'id')::uuid; answer jsonb;
 -- 둘이 사는 월드는 사진관 벽을 둘이 나누므로 한 사람이 더 많이 담고 걸 수 있다.
 pair boolean:=(select count(*)=2 from island_four.members m where m.world=world_id);
begin
 perform 1 from island_four.sessions s where s.scope=env and s.account=member_account and s.world=world_id and s.session=session_id;
 if not found then return '{"error":"session"}'::jsonb; end if;
 if op='list' then
  return jsonb_build_object('photos',(select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'taken',p.taken,'place',p.place,'thumb',p.thumb,'decor',p.decor,'hung',p.hung,'home',p.home) order by p.taken desc,p.id),'[]')
   from island_four.photos p where p.scope=env and p.world=world_id and p.account=member_account));
 elsif op='wall' then
  return jsonb_build_object('photos',(select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'seat',m.seat,'taken',p.taken,'decor',p.decor,'rev',floor(extract(epoch from p.saved_at)*1000)::bigint) order by m.seat,p.taken,p.id),'[]')
   from island_four.photos p join island_four.members m on m.world=p.world and m.account=p.account where p.scope=env and p.world=world_id and p.hung));
 elsif op='thumbs' then
  return jsonb_build_object('thumbs',(select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'thumb',p.thumb)),'[]')
   from island_four.photos p where p.scope=env and p.world=world_id and p.hung and p.id in (select v::uuid from jsonb_array_elements_text(arg->'ids') v limit 50)));
 elsif op='image' then
  select jsonb_build_object('image',p.image) into answer from island_four.photos p
   where p.scope=env and p.world=world_id and p.id=pic and (p.account=member_account or p.hung) limit 1;
  return coalesce(answer,'{"refused":"missing"}'::jsonb);
 end if;
 -- 한 사람의 변경은 차례로 처리해서 장수 제한을 넘지 못한다.
 perform pg_advisory_xact_lock(hashtextextended('island-photos/'||env||'/'||world_id||'/'||member_account,0));
 if op='add' then
  if exists(select 1 from island_four.photos p where p.scope=env and p.world=world_id and p.account=member_account and p.id=pic) then return '{"ok":true}'::jsonb; end if;
  if (select count(*) from island_four.photos p where p.scope=env and p.world=world_id and p.account=member_account)>=(case when pair then 50 else 24 end) then return '{"refused":"full"}'::jsonb; end if;
  insert into island_four.photos(scope,world,account,id,taken,place,image,thumb)
   values(env,world_id,member_account,pic,(arg->>'taken')::bigint,arg->>'place',arg->>'image',arg->>'thumb');
  return '{"ok":true}'::jsonb;
 elsif op='edit' then
  update island_four.photos p set decor=arg->'decor',thumb=arg->>'thumb',saved_at=now() where p.scope=env and p.world=world_id and p.account=member_account and p.id=pic;
 elsif op='hang' then
  if (arg->>'on')::boolean and (select count(*) from island_four.photos p where p.scope=env and p.world=world_id and p.account=member_account and p.hung and p.id<>pic)>=(case when pair then 25 else 10 end) then return '{"refused":"wall"}'::jsonb; end if;
  update island_four.photos p set hung=(arg->>'on')::boolean where p.scope=env and p.world=world_id and p.account=member_account and p.id=pic;
 elsif op='home' then
  if not exists(select 1 from island_four.photos p where p.scope=env and p.world=world_id and p.account=member_account and p.id=pic) then return '{"refused":"missing"}'::jsonb; end if;
  update island_four.photos p set home=(p.id=pic and (arg->>'on')::boolean) where p.scope=env and p.world=world_id and p.account=member_account and p.home is distinct from (p.id=pic and (arg->>'on')::boolean);
  return '{"ok":true}'::jsonb;
 elsif op='remove' then
  delete from island_four.photos p where p.scope=env and p.world=world_id and p.account=member_account and p.id=pic;
 else raise invalid_parameter_value;
 end if;
 if not found then return '{"refused":"missing"}'::jsonb; end if;
 return '{"ok":true}'::jsonb;
end $$;
revoke all on function public.island_four_photos_v1(text,text,text,uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.island_four_photos_v1(text,text,text,uuid,text,jsonb) to anon;
notify pgrst,'reload schema';
commit;
-- 정상이면 결과가 1 로 나온다.
select count(*) as photos_ready from information_schema.tables where table_schema='island_four' and table_name='photos';
