begin;
create table island_private.gardens (
 scope text primary key references island_private.save_keys(scope),
 revision bigint not null check (revision>0),
 receipts jsonb not null default '[[0,0,0],[0,0,0]]'::jsonb,
 plots jsonb not null check(jsonb_typeof(plots)='array' and jsonb_array_length(plots)=4)
);
alter table island_private.gardens enable row level security;
revoke all on island_private.gardens from public,anon,authenticated;
create function public.island_garden_v1(access_key text, player int, command jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 env text;
 kind text:=command->>'op';
 i int:=(command->>'index')::int;
 seed int:=(command->>'crop')::int;
 beds jsonb;
 counts jsonb;
 slot text[];
 p jsonb;
 next_plot jsonb;
 rev bigint;
 ms bigint;
 changed boolean:=false;
begin
 select scope into env from island_private.save_keys where fingerprint=sha256(convert_to(access_key,'UTF8'));
 if env is null or player is null or player not in (0,1) then raise insufficient_privilege; end if;
 if kind='seed' then
  insert into island_private.gardens(scope,revision,plots) values(env,1,command->'plots') on conflict do nothing;
  changed:=found;
 end if;
 select revision,plots,receipts into rev,beds,counts from island_private.gardens where scope=env for update;
 ms:=floor(extract(epoch from clock_timestamp())*1000)::bigint;
 if kind in ('plant','dig','water','harvest') and i between 0 and 3 and seed between 0 and 2 then
  p:=beds->i;
  if p=command->'expected' then
   if kind='dig' and p->>'dug'='false' and p->>'crop'='-1' then
    next_plot:=jsonb_set(p,'{dug}','true');
   elsif kind='plant' and p->>'dug'='true' and p->>'crop'='-1' then
    next_plot:=jsonb_set(p,'{crop}',to_jsonb(seed));
   elsif kind='water' and (p->>'crop')::int between 0 and 2 and p->>'watered'='-1' then
    next_plot:=jsonb_set(p,'{watered}',to_jsonb(ms+900));
   elsif kind='harvest' and (p->>'watered')::bigint>=0 and
    ms-(p->>'watered')::bigint>=(array[45000,75000,120000])[(p->>'crop')::int+1] then
    slot:=array[player::text,p->>'crop'];
    counts:=jsonb_set(counts,slot,to_jsonb((counts#>>slot)::bigint+1));
    next_plot:='{"crop":-1,"dug":false,"watered":-1}'::jsonb;
   end if;
  end if;
  if next_plot is not null then
   beds:=jsonb_set(beds,array[i::text],next_plot);
   rev:=rev+1;
   update island_private.gardens set plots=beds,revision=rev,receipts=counts where scope=env;
   changed:=true;
  end if;
 end if;
 return jsonb_build_object('receipts',coalesce(counts->player,'[0,0,0]'::jsonb),'plots',beds,'revision',coalesce(rev,0),'now',ms,'changed',changed);
end;
$$;
revoke all on function public.island_garden_v1(text,int,jsonb) from public,anon,authenticated;
grant execute on function public.island_garden_v1(text,int,jsonb) to anon;
notify pgrst, 'reload schema';
commit;
