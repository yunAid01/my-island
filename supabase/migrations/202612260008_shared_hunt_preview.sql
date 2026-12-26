begin;
-- Additive preview-only world state. All tables are inaccessible to anon directly.
create table island_private.hunt_preview_clock(singleton boolean primary key check(singleton),revision bigint not null check(revision between 0 and 9007199254740991),available_at bigint not null default 0);
insert into island_private.hunt_preview_clock values(true,0,0);
create table island_private.hunt_preview_monsters(
 region text not null,slot int not null,maximum int not null check(maximum between 3 and 12),
 hp int not null check(hp>=0 and hp<=maximum),generation bigint not null default 0,
 dead_until bigint not null default 0,contributors int not null default 0 check(contributors between 0 and 15),
 bonus_mask int not null default 0 check(bonus_mask between 0 and 15),primary key(region,slot)
);
insert into island_private.hunt_preview_monsters(region,slot,maximum,hp) values
('lava',0,3,3),('lava',1,3,3),('lava',2,12,12),('lava',3,4,4),('lava',4,10,10),('lava',5,3,3),('lava',6,4,4),('lava',7,3,3),('lava',8,3,3),('lava',9,12,12),('lava',10,4,4),('lava',11,10,10),('lava',12,3,3),('lava',13,4,4),
('sky',0,3,3),('sky',1,3,3),('sky',2,10,10),('sky',3,4,4),('sky',4,6,6),('sky',5,3,3),('sky',6,4,4),('sky',7,3,3),('sky',8,3,3),('sky',9,10,10),('sky',10,4,4),('sky',11,6,6),('sky',12,3,3),('sky',13,4,4),
('ice',0,3,3),('ice',1,3,3),('ice',2,9,9),('ice',4,7,7),('ice',5,3,3),('ice',6,4,4),('ice',7,3,3),('ice',8,3,3),('ice',9,9,9),('ice',10,4,4),('ice',11,7,7),('ice',12,3,3),('ice',13,4,4),
('amazon',0,3,3),('amazon',1,3,3),('amazon',2,11,11),('amazon',3,4,4),('amazon',4,7,7),('amazon',5,3,3),('amazon',6,4,4),('amazon',7,3,3),('amazon',8,3,3),('amazon',9,11,11),('amazon',10,4,4),('amazon',11,7,7),('amazon',12,3,3),('amazon',13,4,4),
('deep',0,3,3),('deep',1,3,3),('deep',2,12,12),('deep',3,4,4),('deep',4,6,6),('deep',5,3,3),('deep',6,4,4),('deep',7,3,3),('deep',8,3,3),('deep',9,12,12),('deep',10,4,4),('deep',11,6,6),('deep',12,3,3),('deep',13,4,4),
('desert',0,3,3),('desert',1,3,3),('desert',2,10,10),('desert',4,7,7),('desert',5,3,3),('desert',6,4,4),('desert',7,3,3),('desert',8,3,3),('desert',9,10,10),('desert',10,4,4),('desert',11,7,7),('desert',12,3,3),('desert',13,4,4),
('squirrel',0,3,3),('squirrel',1,3,3),('squirrel',2,8,8),('squirrel',3,4,4),('squirrel',4,5,5),('squirrel',5,3,3),('squirrel',6,4,4),('squirrel',7,3,3),('squirrel',8,3,3),('squirrel',9,8,8),('squirrel',10,4,4),('squirrel',11,5,5),('squirrel',12,3,3),('squirrel',13,4,4),
('moon',0,3,3),('moon',1,3,3),('moon',2,12,12),('moon',3,4,4),('moon',4,10,10),('moon',5,3,3),('moon',6,4,4),('moon',7,3,3),('moon',8,3,3),('moon',9,12,12),('moon',10,4,4),('moon',11,10,10),('moon',12,3,3),('moon',13,4,4);
create table island_private.hunt_preview_roles(
 role_id int primary key check(role_id between 0 and 3),sequence bigint not null default 0,
 last_attack bigint not null default 0,last_region text,last_slot int,last_generation bigint,
 pending bigint[] not null default array[0,0,0,0]::bigint[] check(cardinality(pending)=4)
);
insert into island_private.hunt_preview_roles(role_id) values (0),(1),(2),(3);
alter table island_private.hunt_preview_clock enable row level security;
alter table island_private.hunt_preview_monsters enable row level security;
alter table island_private.hunt_preview_roles enable row level security;
revoke all on island_private.hunt_preview_clock,island_private.hunt_preview_monsters,island_private.hunt_preview_roles from public,anon,authenticated;

create function public.island_hunt_preview_v1(access_key text,player int,command jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 env text; op text:=command->>'op'; ms bigint;
 rev bigint; available_at_ms bigint; profile_rev bigint; profile_state jsonb; target int;
 actor island_private.hunt_preview_roles%rowtype;
 enemy island_private.hunt_preview_monsters%rowtype;
 generation bigint; seq bigint; damage int; bonus boolean; recipient int;
 digest bytea; roll double precision; miles bigint; minimum int; upper_bound int; item int;
 new_pending bigint[];
begin
 select scope into env from island_private.save_keys where fingerprint=sha256(convert_to(access_key,'UTF8'));
 if env is distinct from 'preview' or player is null or player not between 0 and 3 then raise insufficient_privilege; end if;
 if jsonb_typeof(command) is distinct from 'object' then raise invalid_parameter_value; end if;
 target:=player%2;
 -- A single short world lock gives deterministic lock order for attack/redeem.
 select revision,available_at into rev,available_at_ms from island_private.hunt_preview_clock where singleton for update;
 ms:=floor(extract(epoch from clock_timestamp())*1000)::bigint;
 if available_at_ms=0 then
  available_at_ms:=ms+50000;update island_private.hunt_preview_clock set available_at=available_at_ms where singleton;
 end if;
 select * into actor from island_private.hunt_preview_roles where role_id=player;
 if op='read' then
  if command is distinct from '{"op":"read"}'::jsonb then raise invalid_parameter_value; end if;
  select revision,state into profile_rev,profile_state from island_private.profiles where scope=env and role_id=target;
  return jsonb_build_object('now',ms,'revision',rev,'availableAt',available_at_ms,'sequence',actor.sequence,'pending',actor.pending,
   'profile_revision',coalesce(profile_rev,0),'profile_state',profile_state,'monsters',
   (select jsonb_agg(jsonb_build_object('region',m.region,'slot',m.slot,'maxHp',maximum,
      'hp',case when dead_until>0 and dead_until<=ms then maximum else hp end,
      'generation',m.generation+case when dead_until>0 and dead_until<=ms then 1 else 0 end,
      'deadUntil',case when dead_until>0 and dead_until<=ms then 0 else dead_until end)
     order by m.region,m.slot) from island_private.hunt_preview_monsters m));
 end if;
 if op='attack' and ms<available_at_ms then return '{"error":"quarantine"}'::jsonb; end if;
 if op not in ('attack','redeem') or op is null then raise invalid_parameter_value; end if;
 if command->>'expected_profile_revision' is null then raise invalid_parameter_value; end if;
 select revision,state into profile_rev,profile_state from island_private.profiles where scope=env and role_id=target for update;
 if profile_rev is distinct from (command->>'expected_profile_revision')::bigint then return '{"conflict":true}'::jsonb; end if;
 if profile_rev is null or profile_rev>=9007199254740991 then raise invalid_parameter_value; end if;
 if op='redeem' then
  if (select count(*) from jsonb_object_keys(command))<>4 or command->'expected_pending' is distinct from to_jsonb(actor.pending) then return '{"conflict":true}'::jsonb; end if;
  if actor.pending=array[0,0,0,0]::bigint[] then return '{"ok":true,"unchanged":true}'::jsonb; end if;
  if jsonb_typeof(command->'new_profile_state') is distinct from 'object' or command->'new_profile_state'->'version' is distinct from '1'::jsonb
   or command->'new_profile_state'->'role' is distinct from to_jsonb(target) then raise invalid_parameter_value; end if;
  -- Legacy profile row is opaque compressed JSON; only key-bearing server may call.
  -- Both credit and receipt consumption occur in this one transaction.
  update island_private.profiles set revision=revision+1,state=command->'new_profile_state',saved_at=clock_timestamp() where scope=env and role_id=target;
  update island_private.hunt_preview_roles set pending=array[0,0,0,0]::bigint[] where role_id=player;
  update island_private.hunt_preview_clock set revision=revision+1 where singleton;
  return jsonb_build_object('ok',true,'profile_revision',profile_rev+1);
 end if;
 if (select count(*) from jsonb_object_keys(command))<>8 or not command ?& array['op','region','slot','generation','sequence','expected_profile_revision','power','bonus'] then raise invalid_parameter_value; end if;
 generation:=(command->>'generation')::bigint; seq:=(command->>'sequence')::bigint; damage:=(command->>'power')::int; bonus:=(command->>'bonus')::boolean;
 if generation is null or generation<0 or seq is null or seq not between 1 and 9007199254740991 or damage is null or damage not between 1 and 4 or bonus is null then raise invalid_parameter_value; end if;
 select * into enemy from island_private.hunt_preview_monsters m where m.region=command->>'region' and m.slot=(command->>'slot')::int;
 if not found then return '{"error":"target"}'::jsonb; end if;
 if seq=actor.sequence and actor.last_region=enemy.region and actor.last_slot=enemy.slot and actor.last_generation=generation then return '{"ok":true,"replayed":true}'::jsonb; end if;
 if seq<>actor.sequence+1 then return '{"error":"sequence"}'::jsonb; end if;
 if ms-actor.last_attack<780 then return '{"error":"cooldown"}'::jsonb; end if;
 if enemy.dead_until>0 and enemy.dead_until<=ms then
  enemy.generation:=enemy.generation+1;enemy.hp:=enemy.maximum;enemy.dead_until:=0;enemy.contributors:=0;enemy.bonus_mask:=0;
 end if;
 if enemy.generation<>generation or enemy.hp=0 then return '{"error":"generation"}'::jsonb; end if;
 if bonus and (enemy.contributors & (1 << player))=0 then enemy.bonus_mask:=enemy.bonus_mask | (1 << player); end if;
 enemy.contributors:=enemy.contributors | (1 << player);enemy.hp:=greatest(0,enemy.hp-damage);
 if enemy.hp=0 then
  enemy.dead_until:=ms+50000;minimum:=12+(enemy.maximum-3)*3;upper_bound:=26+(enemy.maximum-3)*5;
  for recipient in 0..3 loop
   if (enemy.contributors & (1 << recipient))=0 then continue; end if;
   digest:=sha256(convert_to(concat_ws(':','hunt-preview-v1',access_key,enemy.region,enemy.slot,enemy.generation,recipient),'UTF8'));
   roll:=(get_byte(digest,0)::bigint*16777216+get_byte(digest,1)*65536+get_byte(digest,2)*256+get_byte(digest,3))/4294967296.0;
   miles:=minimum+least(upper_bound-minimum,floor((1-power(1-roll,case when enemy.maximum>=10 then 1.55 when enemy.maximum>=6 then 1.25 else 1 end))*(upper_bound-minimum+1)))::bigint;
   if (enemy.bonus_mask & (1 << recipient))<>0 then miles:=miles+5; end if;
   select pending into new_pending from island_private.hunt_preview_roles where role_id=recipient;
   new_pending[1]:=new_pending[1]+miles;
   if get_byte(digest,4)<102 then item:=2+get_byte(digest,5)%3;new_pending[item]:=new_pending[item]+1; end if;
   if exists(select 1 from unnest(new_pending) n where n<0 or n>9007199254740991) then raise numeric_value_out_of_range; end if;
   update island_private.hunt_preview_roles set pending=new_pending where role_id=recipient;
  end loop;
 end if;
 update island_private.hunt_preview_monsters m set hp=enemy.hp,generation=enemy.generation,dead_until=enemy.dead_until,
  contributors=enemy.contributors,bonus_mask=enemy.bonus_mask where m.region=enemy.region and m.slot=enemy.slot;
 update island_private.hunt_preview_roles set sequence=seq,last_attack=ms,last_region=enemy.region,last_slot=enemy.slot,last_generation=generation where role_id=player;
 update island_private.hunt_preview_clock set revision=revision+1 where singleton;
 return '{"ok":true}'::jsonb;
end;
$$;
revoke all on function public.island_hunt_preview_v1(text,int,jsonb) from public,anon,authenticated;
grant execute on function public.island_hunt_preview_v1(text,int,jsonb) to anon;
notify pgrst,'reload schema';
commit;
