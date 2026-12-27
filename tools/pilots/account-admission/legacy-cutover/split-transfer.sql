-- Local-only private transfer identity receipt, not a hosted migration.
create table island_sidecar_proof.transfer_receipt(
 singleton boolean primary key check(singleton),
 source_cluster text not null check(source_cluster~'^[0-9a-f]{64}$'),
 target_cluster text not null check(target_cluster~'^[0-9a-f]{64}$'),
 fence_digest text not null check(fence_digest~'^[0-9a-f]{64}$'),
 check(source_cluster<>target_cluster)
);
alter table island_sidecar_proof.transfer_receipt enable row level security;
revoke all on island_sidecar_proof.transfer_receipt from public,anon,authenticated,service_role;
