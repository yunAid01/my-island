# 9인 최악 부하 검수 · 2026-12-27
Status: local pilot only. No production traffic, no remote DB writes. The #55 verified tree is unchanged.

## Measurement
- Maximum 9 unique active accounts concentrated in 5/2/2 rooms. Four worlds have 15 memberships but repeated accounts cannot be logged in twice.
- Exact PostgreSQL account/profile handlers in local PGlite: 9 simultaneous logins, 216 saves across 24 shared rounds, 36 identical replay operations, 54 renews, 18 reads, 9 releases; all credits persisted once, zero active leases. Save p95 26.9ms on a single local connection, not hosted latency or capacity.
- Existing production-shaped four-seat mock and five-seat synthetic transport: 9 checks pass. 9-player modeled regular 61.88 events/s, action-heavy 82.5 events/s, peak 132/s.
- 12 deterministic mixed 180s trials, 9 unique accounts. Each action is an immutable queued ID, pose is replaceable.
  - fixed40: 12,261/14,904 actions delivered, up to 220 pending, max queue delay 16,980ms.
  - adaptive40/55/60: 14,904/14,904 delivered, zero pending, peak 75 events/s, max queue delay 720ms, worst p95 modeled prediction error 1.68m, average 31.89 events/s.
  - phase averages: idle 2.2, regular 22.63, irregular 30.47, extreme sustained 55.81.
- Separate 12-seed irregular fixed-quality comparison: rate40/reserve8 vs rate35/reserve15, same 30.47 mean events/s, worst p95 error .57m vs .87m, peak64 vs61.

## Design to connect later
Reserve provider headroom beyond poses for grants, presence, chat and database changes. Use an independently enforced shared fleet budget and real quota counters, not a per-browser budget multiplied by users. Prioritize authenticated durable authoritative actions over replaceable poses. Bound retry/queue lengths, use IDs and idempotent application acknowledgements; explicitly fail/stop new admissions if reliable backlog cannot drain. Never silently drop essential events or promise unlimited play. The current candidate is only a deterministic scheduler model: no actual provider, client integration, measured Korean network or hardware rendering.

Reproduce locally: `node tools/pilots/world-load-dynamic-check.mjs` (no connections).

## Current Free headroom and small legacy patch
As observed Dec 27, the shared Free organization used 1,165,853 of 2,000,000 monthly Realtime messages; 834,147 remaining before Jan19 renewal. Usage data may lag by an hour. Free project limit 100 messages/sec; [Supabase limits](https://supabase.com/docs/guides/realtime/limits), [message accounting](https://supabase.com/docs/guides/platform/manage-your-usage/realtime-messages). Do not run broad provider load tests or upgrade plans automatically.
The legacy candidate ignores duplicate private pair movement demand in the public lobby; slows only far (>72m) ordinary outdoor peers, keeps near/fast/travel/interior/pilot cadence and immediate actions. Mock of real connect(), 60 seconds each:
- pair moving 11.37 -> 8.30 events/s, public lobby 3.93 -> .87; action 15 -> 13.33.
- four players split into two distant pairs 30.6 -> 20.2, actions 40 -> 33.33.
- all four together 30.6 moving / 40 action unchanged.
These are local fanout counts, not provider throughput or real device FPS. All presence and immediate action checks pass. This modest patch does not solve the entire monthly quota by itself. Only a separately verified account transport with a real usage budget can safely adopt the adaptive simulator.

## Position-intent prototype (not wired)
`src/world/social/pose-intent.ts` is a bounded replaceable visual lane. It sends a fresh position and velocity on start/stop, turn, drift, place change or a keyframe; a receiver rejects stale sequence/clock and clamps extrapolation time, then expires. Only ordinary walking speeds up to 8m/s are supported. Authoritative actions and collision/reward logic are **not** based on predicted coordinates.
Separate 12-seed x 180s trials, 9 players, 60–180ms synthetic one-way latency: regular movement 16.63 modeled fanout events/s, rapid turns 17.42/s (fixed 500ms theoretical fanout 66/s), worst per-run p95 .184m/.296m and worst max 1.499m. These are position-only model estimates; actual authoritative action messages, presence, reconnects, network accounting and rendering must be measured separately. Do not activate as a production transport without compatible clients and verified provider authorization.
