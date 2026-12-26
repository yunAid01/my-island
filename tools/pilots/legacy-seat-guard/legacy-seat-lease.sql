-- DRAFT ONLY. Do not place in supabase/migrations or apply to hosted DB.
-- Existing legacy profile/visitor rows, keys, gardens and realtime policies
-- remain unchanged. Only a preview key may operate this separate lease table.
begin;
create table island_private.legacy_seat_leases_draft (
 scope text not null references island_private.save_keys(scope) check(scope='preview'),
 seat integer not null check(seat between 0 and 3),
 session_id uuid,
 generation bigint not null check(generation>=1),
 until_at timestamptz not null,
 primary key(scope,seat)
);
alter table island_private.legacy_seat_leases_draft enable row level security;
revoke all on island_private.legacy_seat_leases_draft from public,anon,authenticated;
create function public.island_legacy_seat_lease_draft(
 p_access_key text,p_seat integer,p_session uuid,p_generation bigint,p_operation text
) returns jsonb language plpgsql security definer set search_path='' as $$
declare accepted bigint; deadline timestamptz;
begin
 perform 1 from island_private.save_keys where scope='preview' and fingerprint=sha256(convert_to(p_access_key,'UTF8'));
 if not found or p_seat is null or p_seat not between 0 and 3 or p_session is null then raise insufficient_privilege; end if;
 if p_operation='claim' and p_generation is null then
  insert into island_private.legacy_seat_leases_draft(scope,seat,session_id,generation,until_at)
   values('preview',p_seat,p_session,1,clock_timestamp()+interval '45 seconds')
  on conflict(scope,seat) do update set session_id=excluded.session_id,
   generation=island_private.legacy_seat_leases_draft.generation+1,until_at=excluded.until_at
   where island_private.legacy_seat_leases_draft.until_at<=clock_timestamp()
  returning generation,until_at into accepted,deadline;
 elsif p_generation is not null and p_generation>0 and p_operation='renew' then
  update island_private.legacy_seat_leases_draft set until_at=clock_timestamp()+interval '45 seconds'
   where scope='preview' and seat=p_seat and session_id=p_session and generation=p_generation and until_at>clock_timestamp()
   returning generation,until_at into accepted,deadline;
 elsif p_generation is not null and p_generation>0 and p_operation='check' then
  select generation,until_at into accepted,deadline from island_private.legacy_seat_leases_draft
   where scope='preview' and seat=p_seat and session_id=p_session and generation=p_generation and until_at>clock_timestamp();
 elsif p_generation is not null and p_generation>0 and p_operation='release' then
  -- Revoke the prior session immediately. Keep its deadline as a tombstone
  -- until old realtime credentials have expired; no new claimant overlaps.
  update island_private.legacy_seat_leases_draft set session_id=null
   where scope='preview' and seat=p_seat and session_id=p_session and generation=p_generation and until_at>clock_timestamp()
   returning generation,until_at into accepted,deadline;
 else raise invalid_parameter_value; end if;
 return jsonb_build_object('ok',accepted is not null,'generation',accepted,'until',deadline);
end;$$;
revoke all on function public.island_legacy_seat_lease_draft(text,integer,uuid,bigint,text) from public,anon,authenticated;
grant execute on function public.island_legacy_seat_lease_draft(text,integer,uuid,bigint,text) to anon;
commit;
