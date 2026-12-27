-- LOCAL SYNTHETIC ARCHIVE ONLY: never apply to hosted SQL editor.
-- No public RPC, activation switch, or live writer change.
create schema island_sidecar_proof;
revoke all on schema island_sidecar_proof from public,anon,authenticated,service_role;
create table island_sidecar_proof.archive (
 singleton boolean primary key check(singleton),
 source_snapshot jsonb not null,
 account_mapping jsonb not null,
 sidecar_plan jsonb not null,
 check(jsonb_typeof(source_snapshot)='object'),
 check(jsonb_typeof(account_mapping)='array' and jsonb_array_length(account_mapping)=4),
 check(jsonb_typeof(sidecar_plan)='object' and sidecar_plan->'activationReady'='false'::jsonb)
);
create table island_sidecar_proof.receipt (
 singleton boolean primary key references island_sidecar_proof.archive(singleton),
 source_digest text not null check(source_digest ~ '^[0-9a-f]{64}$'),
 mapping_digest text not null check(mapping_digest ~ '^[0-9a-f]{64}$'),
 plan_digest text not null check(plan_digest ~ '^[0-9a-f]{64}$'),
 integrity jsonb not null check(jsonb_typeof(integrity)='object')
);
alter table island_sidecar_proof.archive enable row level security;
alter table island_sidecar_proof.receipt enable row level security;
revoke all on all tables in schema island_sidecar_proof from public,anon,authenticated,service_role;
