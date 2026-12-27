// Opens the built HTML in Chromium: errors, every place button, walking, moving rides, tap names. `node view-check.mjs [shots folder] [place…]`
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const [folder, ...only] = process.argv.slice(2), page0 = fileURLToPath(new URL('../../../.local-only/kkuber-land/kkuber-land.html', import.meta.url));
if (folder) await mkdir(folder, { recursive: true });
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 960, height: 540 } }), errors = [], results = [];
page.setDefaultTimeout(240000);
page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
const check = (name, ok, more = '') => { results.push(ok); console.log(ok ? 'ok  ' : 'FAIL', name, more); };
await page.goto(`file://${page0}`); await page.waitForFunction(() => window.park, null, { timeout: 240000 });
check('loads', true, JSON.stringify(await page.evaluate(() => ({ calls: park.info.render.calls, triangles: park.info.render.triangles }))));
await page.evaluate(() => park.mood.pick('한낮', '맑음'));
const names = (await page.locator('#places button').allTextContents()).filter((n) => !only.length || only.includes(n));
let last = '';
for (const [i, name] of names.entries()) {
  await page.evaluate((n) => { [...document.querySelectorAll('#places button')].find((b) => b.textContent === n).click(); }, name);
  await page.waitForTimeout(900); const at = await page.evaluate(() => park.camera.position.toArray().map(Math.round).join());
  if (at === last) check(`button ${name}`, false, at); last = at;
  if (folder) await page.screenshot({ path: `${folder}/${String(i).padStart(2, '0')}.png` });
}
check('place buttons', true, `${names.length}`);
if (!only.length) {
  const moved = await page.evaluate(() => { const s = () => JSON.stringify(park.motion.state), a = JSON.parse(s()); for (let i = 0; i < 400; i += 1) park.ride(0.05); const b = JSON.parse(s()); return Object.keys(b).map((k) => [k, typeof b[k] === 'number' ? b[k] !== a[k] : b[k].s !== a[k].s, b[k]]); });
  for (const [k, ok] of moved) check(`moves ${k}`, ok);
  await page.evaluate(() => { park.go('회전목마'); park.mode(true); }); const from = await page.evaluate(() => park.camera.position.toArray());
  await page.keyboard.down('KeyW'); await page.waitForTimeout(6000); await page.keyboard.up('KeyW'); const to = await page.evaluate(() => park.camera.position.toArray());
  check('walking', Math.hypot(to[0] - from[0], to[2] - from[2]) > 0.5, `${Math.hypot(to[0] - from[0], to[2] - from[2]).toFixed(1)} m`);
  if (folder) await page.screenshot({ path: `${folder}/walk.png` });
  await page.evaluate(() => park.mode(false));
  for (const [place, word] of [['대관람차', '대관람차'], ['큰 무대', '큰 무대'], ['강철 코스터', '강철 코스터'], ['바이킹 배', '바이킹 배']]) { const got = await page.evaluate((p) => { park.go(p); park.camera.updateMatrixWorld(); const got = new Set(); for (let y = 150; y < 400; y += 12) for (let x = 330; x < 630; x += 25) got.add(park.tap(x, y)); return [...got].join(' / '); }, place); check(`tap ${place}`, got.includes(word), got); }
  for (const [hour, air] of [['노을', '흐림'], ['밤', '맑음'], ['한낮', '비'], ['한낮', '눈']]) { const ok = await page.evaluate(([h, w]) => { park.go('빛나무 광장'); park.mood.pick(h, w); return document.getElementById('now').textContent; }, [hour, air]); await page.waitForTimeout(1500); if (folder) await page.screenshot({ path: `${folder}/${hour}-${air}.png` }); check(`sky ${hour} ${air}`, ok.startsWith('꾸버랜드'), ok); }
}
const real = errors.filter((e) => !/open-meteo|ERR_|Failed to load resource/i.test(e)); check('no script errors', !real.length, real.slice(0, 5).join(' | ')); if (errors.length > real.length) console.log('note: live weather was not reachable here');
await browser.close(); process.exit(results.every(Boolean) ? 0 : 1);
