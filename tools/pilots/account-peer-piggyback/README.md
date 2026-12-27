# Piggyback observation (isolated local proof, not enabled)

This is an **unwired** port wrapper and observation scheduler, not an HTTP
route, migration, renderer update, subscription or deployment change.
Run:

```sh
node --test tools/pilots/account-peer-piggyback/client.test.mjs
node --experimental-strip-types tools/pilots/account-peer-piggyback/check.mjs /path/to/pglite/dist/index.js
node tools/pilots/account-peer-piggyback/schedule.mjs
```

A newly committed movement batch whose ACK confirms its exact sequence
and is not a replay can attach one successful read-only peer projection.
The trusted wrapper checks the exact signed caller's account, nonce,
world, role and generation before and after. The existing projection
rechecks active SQL lease/session and excludes other worlds. A failed
read cannot alter successful movement or turn it into a retryable write.
Replayed batches never cause a new read. No new DB columns, writes or
public endpoints. Existing movement, lease and farm event behavior is
untouched. Renewal piggyback is deferred: the current renewal response
has no durable command identifier. Attaching farm events is out of scope
and separate farm polling must not be suppressed.

Local invocation order is associated with the response by the actual port,
not an echoed client field. A response can only settle the latest request
once; late, duplicate, malformed, foreign, generation/serial rollback and
expired observations cannot become fresh. Freshness uses the lesser of
the original server deadline and local request-start + 2 seconds. A newer
shorter expiry replaces an older deadline. Latest failed validation clears
confirmed authority; only last confirmed visual positions can freeze,
explicitly stale and without action, generation, event or proximity facts.
Expired local lease/ticket or stop removes those visuals too.

Synthetic PostgreSQL proof uses actual scrypt-password account fixture,
signed session, lease and movement SQL, with same-world peer + foreign
world account. It validates one checkpoint write + one peer RPC, replay
zero new writes/reads, unauthorized denial, valid projection, expired peer
exclusion and stale/out-of-order client handling. No provider access.

## Ceiling estimate (not hosted measurements)

Deterministic ideal zero-RTT hour, uninterrupted movement batches every 3s,
poll check every 1.1s, renewal every 8s, 100ms simulation grid. Strict
1200ms lookahead guard; no fresh projection is invented to bridge gaps.

| Per person per hour | Existing | Isolated pilot |
|---|---:|---:|
| Separate peer HTTP reads | 3273 | 2292 |
| Movement batches | 1199 | 1199 |
| Renewals | 449 | 449 |
| Total client invocations | 4921 | 3940 |
| Peer DB RPC reads | 3273 | 3491 |
| Ideal stale interval | 0ms | 0ms |

Thus possible HTTP invocation reduction 981/h (19.9%) with *increased*
DB reads 218/h (6.7%). No DB-read, egress, CPU, provider or real-world
financial savings are proven. With 9 simultaneously active accounts and
800k illustrative headroom, 44,289→35,460 invocations/h (18.1→22.6 hours).
For five, 24,605→19,700/h (32.5→40.6 hours). These exclude login, release,
domain actions and other traffic. Idle movement has no batches: no
piggyback savings. Actual latency may produce honest stale gaps; benchmark
does not establish mobile or provider performance. The server read adds
latency to each successful batch ACK, so this is not suitable for activation
without actual delay/failure and two-device render checks, bounded provider
quota evidence, and an explicit decision on the additional DB read cost.
