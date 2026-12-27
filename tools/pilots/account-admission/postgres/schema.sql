-- DRAFT ONLY. Deliberately not in supabase/migrations. No actual accounts,
-- credentials, or legacy rows are imported. All four new worlds start closed.
create schema island_account_draft;
revoke all on schema island_account_draft from public,anon,authenticated,service_role;

create table island_account_draft.worlds (
 world_id text primary key,
 capacity smallint not null,
 enabled boolean not null default false,
 check ((world_id,capacity) in (('dkrc',5),('janghowon',4),('healing',4),('boksul',2))),
 unique(world_id,capacity)
);
insert into island_account_draft.worlds(world_id,capacity)
 values ('dkrc',5),('janghowon',4),('healing',4),('boksul',2);

-- Stable private roster keys are not passwords or login names. This is the
-- owner-approved four-world plan, not an open public registration system.
create table island_account_draft.roster_accounts (
 member_key text primary key
);
insert into island_account_draft.roster_accounts values
 ('jiwon'),('yejin'),('taeyoung'),('beomjin'),('seoyeon'),('hyoseon'),('hyerin'),('kyungmin'),('jinju');
create table island_account_draft.roster (
 world_id text not null references island_account_draft.worlds(world_id),
 seat smallint not null,
 member_key text not null references island_account_draft.roster_accounts(member_key),
 primary key(world_id,seat),unique(world_id,member_key),unique(world_id,seat,member_key)
);
insert into island_account_draft.roster values
 ('dkrc',0,'jiwon'),('dkrc',1,'yejin'),('dkrc',2,'taeyoung'),('dkrc',3,'beomjin'),('dkrc',4,'seoyeon'),
 ('janghowon',0,'jiwon'),('janghowon',1,'yejin'),('janghowon',2,'hyoseon'),('janghowon',3,'hyerin'),
 ('healing',0,'jiwon'),('healing',1,'yejin'),('healing',2,'kyungmin'),('healing',3,'jinju'),
 ('boksul',0,'jiwon'),('boksul',1,'yejin');
create table island_account_draft.accounts (
 account_id uuid primary key,
 member_key text not null unique references island_account_draft.roster_accounts(member_key),
 login_id text not null unique check(login_id ~ '^[a-z0-9_-]{1,24}$'),
 salt bytea not null check(octet_length(salt)=16),
 password_hash bytea not null check(octet_length(password_hash)=64),
 enabled boolean not null default false,
 generation bigint not null default 0 check(generation between 0 and 9007199254740991),
 unique(account_id,member_key)
);
create table island_account_draft.memberships (
 world_id text not null,
 account_id uuid not null,
 member_key text not null,
 capacity smallint not null,
 seat smallint not null check(seat>=0 and seat<capacity),
 enabled boolean not null default false,
 primary key(world_id,account_id),
 foreign key(account_id,member_key) references island_account_draft.accounts(account_id,member_key),
 foreign key(world_id,seat,member_key) references island_account_draft.roster(world_id,seat,member_key),
 foreign key(world_id,capacity) references island_account_draft.worlds(world_id,capacity),
 unique(world_id,seat), unique(world_id,account_id,seat)
);
create table island_account_draft.sessions (
 nonce uuid primary key,
 account_id uuid not null,
 world_id text not null,
 expires_at timestamptz not null,
 revoked boolean not null default false,
 foreign key(world_id,account_id) references island_account_draft.memberships(world_id,account_id),
 unique(nonce,account_id,world_id)
);
-- One active physical account globally, with a separate unique world seat.
create table island_account_draft.leases (
 account_id uuid primary key,
 world_id text not null,
 seat smallint not null,
 nonce uuid not null unique,
 generation bigint not null check(generation between 1 and 9007199254740991),
 until_at timestamptz not null,
 foreign key(world_id,account_id,seat) references island_account_draft.memberships(world_id,account_id,seat),
 foreign key(nonce,account_id,world_id) references island_account_draft.sessions(nonce,account_id,world_id),
 unique(world_id,seat)
);
create index draft_session_expiry on island_account_draft.sessions(expires_at);
create table island_account_draft.personal_progress (
 account_id uuid primary key references island_account_draft.accounts(account_id),
 revision bigint not null check(revision between 1 and 9007199254740991),
 state jsonb not null check(jsonb_typeof(state)='object' and octet_length(state::text)<=65536)
);
create table island_account_draft.estates (
 world_id text not null,
 account_id uuid not null,
 revision bigint not null check(revision between 1 and 9007199254740991),
 state jsonb not null check(jsonb_typeof(state)='object' and octet_length(state::text)<=65536),
 primary key(world_id,account_id),
 foreign key(world_id,account_id) references island_account_draft.memberships(world_id,account_id)
);
create table island_account_draft.world_state (
 world_id text primary key references island_account_draft.worlds(world_id),
 revision bigint not null check(revision between 0 and 9007199254740991),
 state jsonb not null check(jsonb_typeof(state)='object' and octet_length(state::text)<=262144)
);
insert into island_account_draft.world_state select world_id,0,'{}'::jsonb from island_account_draft.worlds;
-- Receipt survives reconnect; identity is canonical membership, not seat alias.
-- Request hash protects against reuse of one operation id for another write.
create table island_account_draft.receipts (
 world_id text not null,
 account_id uuid not null,
 operation_id uuid not null,
 request_hash bytea not null check(octet_length(request_hash)=32),
 response jsonb not null check(jsonb_typeof(response)='object' and octet_length(response::text)<=256),
 primary key(world_id,account_id,operation_id),
 foreign key(world_id,account_id) references island_account_draft.memberships(world_id,account_id)
);
alter table island_account_draft.roster_accounts enable row level security;
alter table island_account_draft.roster enable row level security;
alter table island_account_draft.worlds enable row level security;
alter table island_account_draft.accounts enable row level security;
alter table island_account_draft.memberships enable row level security;
alter table island_account_draft.sessions enable row level security;
alter table island_account_draft.leases enable row level security;
alter table island_account_draft.personal_progress enable row level security;
alter table island_account_draft.estates enable row level security;
alter table island_account_draft.world_state enable row level security;
alter table island_account_draft.receipts enable row level security;
revoke all on all tables in schema island_account_draft from public,anon,authenticated,service_role;
