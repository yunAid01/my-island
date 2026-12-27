# Password-admitted batched movement renderer (local-only)

```sh
CHROMIUM_PATH=/path/to/chromium BATCH_SCREENSHOT_PREFIX=/tmp/batch-preview node --experimental-strip-types tools/pilots/account-batch-renderer/check.mjs /path/to/pglite/dist/index.js
```

Explicit `batched-account-preview` connection only: the existing read-only
and one-second authoritative entry contracts remain unchanged. Actual
password/scrypt admission, signed aw1, canonical seat, live lease and SQL
checkpoint start gate the private module. No gameReady, hosted route or
production entry change. This test fixture has one local WebGL renderer and
a confirm-only loopback presence sink, not hosted realtime.

Client samples actual controls at 250ms, interpolates a predicted visual foot
using the same pure seed-zero home collision rules as server, and aligns
model animation to actual displayed movement. The public presence emitter
uses only confirmed coordinates; fixture validates every sent pose against
a bounded history of actual SQL-authority responses. Stop flushes the queued
batch; no idle movement timer traffic; existing independent presence
polling/heartbeat remains. Greeting resets input and waits for an explicit
checkpoint/flush acknowledgement, with bounded 250/500/1000ms retries and
failure after four. No other interactive gameplay added to this renderer.
An ACK deliberately lost during greeting must produce exact command replay
before the public wave. Actual 390px Chromium scene motion and camera change
verified with root position instrumentation and screenshots. SwiftShader's
lower render-resolution screenshots are evidence, not native-device visual
quality or FPS measurement. Prediction can wait one 250ms sample on first
input and pause while uncertain ACK; real device feel/frame time remains
to be measured on multiple devices.

This is home-only static outdoor movement. Dynamic collision/indoor/travel
visuals, full game controls, long-lived provider budget and real multi-peer
integration remain gated. Do not publish or expose actual production data.
