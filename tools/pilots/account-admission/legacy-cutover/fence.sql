-- LOCAL SYNTHETIC PROOF ONLY. Never apply to a hosted database.
-- No runtime migration or public RPC. A separate cluster cutover requires
-- durable source fencing, audited export/restore and owner authorization.
create schema island_cutover_proof;
revoke all on schema island_cutover_proof from public,anon,authenticated,service_role;
create table island_cutover_proof.gate (
 singleton boolean primary key check(singleton),
 fenced boolean not null default false,
 plan_digest text check(plan_digest ~ '^[0-9a-f]{64}$'),
 check(fenced=(plan_digest is not null))
);
insert into island_cutover_proof.gate(singleton) values(true);
create table island_cutover_proof.receipt (
 singleton boolean primary key check(singleton),
 plan_digest text not null check(plan_digest ~ '^[0-9a-f]{64}$'),
 source_digests jsonb not null check(jsonb_typeof(source_digests)='array' and jsonb_array_length(source_digests)=2),
 records integer not null check(records=4)
);
alter table island_cutover_proof.gate enable row level security;
alter table island_cutover_proof.receipt enable row level security;
revoke all on all tables in schema island_cutover_proof from public,anon,authenticated,service_role;
-- SHARE row lock conflicts with migration's UPDATE, including old snapshots
-- under repeatable-read (serialization error rather than bypass).
create function island_cutover_proof.require_unfenced()
returns trigger language plpgsql security definer set search_path='' as $$
declare scope_old text;scope_new text;blocked boolean;
begin
 if TG_OP<>'INSERT' then scope_old:=OLD.scope;end if;
 if TG_OP<>'DELETE' then scope_new:=NEW.scope;end if;
 if scope_old='production' or scope_new='production' then
  select fenced into blocked from island_cutover_proof.gate where singleton for share;
  if blocked is distinct from false then raise exception 'Legacy writes frozen' using errcode='42501';end if;
 end if;
 if TG_OP='DELETE' then return OLD;end if;
 return NEW;
end;$$;
-- Legacy profile RPC, gardens, and old alternative-world writers cannot
-- bypass the fence by INSERT/UPDATE/DELETE or ON CONFLICT.
create trigger cutover_profile_write before insert or update or delete on island_private.profiles
for each row execute function island_cutover_proof.require_unfenced();
create trigger cutover_garden_write before insert or update or delete on island_private.gardens
for each row execute function island_cutover_proof.require_unfenced();
create trigger cutover_world_profile_write before insert or update or delete on island_private.world_profiles
for each row execute function island_cutover_proof.require_unfenced();
create trigger cutover_world_lease_write before insert or update or delete on island_private.world_leases
for each row execute function island_cutover_proof.require_unfenced();
create trigger cutover_free_write before insert or update or delete on island_private.common_free_fields
for each row execute function island_cutover_proof.require_unfenced();
create trigger cutover_fixed_write before insert or update or delete on island_private.common_fixed_gardens
for each row execute function island_cutover_proof.require_unfenced();
revoke all on function island_cutover_proof.require_unfenced() from public,anon,authenticated,service_role;
