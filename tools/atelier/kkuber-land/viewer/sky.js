// Sky dome, sun and moon light, haze. Everything follows one state: {sun, moon, cloud, gloom, haze}.
import * as THREE from 'three';
import { light } from '../../dankook/viewer/cargo.js';

const mix = THREE.MathUtils.lerp, step = THREE.MathUtils.smoothstep, C = (h) => new THREE.Color(h);
const TONES = { night: [C('#18203f'), C('#464b6a')], dusk: [C('#8b93b8'), C('#f8cb9f')], day: [C('#6fa9cf'), C('#e2e8df')], grey: [C('#a3aab0'), C('#d2d2ca')] };

export function sky(scene, renderer) {
  const u = { zenith: { value: C(0) }, horizon: { value: C(0) }, sun: { value: new THREE.Vector3(0, 1, 0) }, moon: { value: new THREE.Vector3(0, 1, 0) }, glow: { value: C(0) }, cloud: { value: 0 }, haze: { value: 0 }, light: { value: 1 }, stars: { value: 0 }, time: { value: 0 }, wind: { value: new THREE.Vector2(0.004, 0.002) } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(6000, 48, 32), new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 zenith, horizon, sun, moon, glow; uniform float haze, cloud, light, stars, time; uniform vec2 wind;
    float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
    void main(){ vec3 r = normalize(d); float h = max(r.y, 0.), s = max(dot(r, sun), 0.);
      vec3 c = mix(horizon, zenith, pow(h, .55)); c += glow * (pow(s, 6.) * .35 + pow(s, 60.) * .5) * (1. - cloud * .7);
      vec2 g = floor(r.xz / (abs(r.y) + .3) * 220.); float t = step(.9965, hash(g)); c += t * stars * hash(g + 3.) * (1. - cloud) * smoothstep(.02, .3, r.y) * .8;
      float disc = smoothstep(.99990, .99996, dot(r, sun)); c += disc * vec3(9., 7.6, 5.4) * (1. - cloud * .85) * smoothstep(-.02, .02, sun.y);
      float far = distance(r, moon) / .013; if (far < 1. && moon.y > 0.) { vec3 n = normalize((r - moon) / .013 - moon * sqrt(1. - far * far)); c = mix(c, vec3(1., .96, .86) * (.06 + max(dot(n, sun), 0.) * 1.3), (stars * .9 + .1) * (1. - cloud * .8)); }
      if (r.y > .01) { vec2 p = r.xz / (r.y + .16) * 1.25 + wind * time; float f = fbm(p + fbm(p * 1.7) * .5), low = .86 - cloud * .78, a = smoothstep(low, low + .24, f) * smoothstep(.01, .16, r.y);
        float lit = .62 + .5 * smoothstep(.0, .3, f - fbm(p + sun.xz * .18 + .05)); vec3 w = mix(horizon * .55 + .5 * light, horizon * .62 + zenith * .2, cloud * .75) * lit * mix(.5, 1., light) + glow * pow(s, 4.) * .3; c = mix(c, w, a * .93); }
      c = mix(c, horizon, haze * smoothstep(.75, .0, r.y));
      gl_FragColor = vec4(c, 1.); #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`.replace('gl_FragColor = vec4(c, 1.); #inc', 'gl_FragColor = vec4(c, 1.);\n#inc') }));
  dome.frustumCulled = false; dome.renderOrder = -1; scene.add(dome);
  const fill = new THREE.HemisphereLight('#fff', '#e9cfac', 1), key = new THREE.DirectionalLight('#fff', 3);
  key.castShadow = true; Object.assign(key.shadow.camera, { left: -760, right: 760, top: 700, bottom: -700, near: 10, far: 2600 });
  key.shadow.mapSize.setScalar(Math.min(light ? 2048 : 4096, renderer.capabilities.maxTextureSize)); key.shadow.normalBias = 0.7;
  key.target.position.set(120, 40, 20); scene.add(fill, key, key.target); scene.fog = new THREE.Fog('#fff', 600, 6000);
  const pmrem = new THREE.PMREMGenerator(renderer), last = new THREE.Vector3(); let env = null, mark = '';

  return {
    uniforms: u, key, dome,
    /** Shadows follow the eye: fine ones up close, wide ones from the air. */
    frame(at, reach) {
      const half = [45, 90, 180, 360, 760].find((h) => h >= reach) || 760, step = half / 5, far = half === 760, c = far ? new THREE.Vector3(120, 40, 20) : new THREE.Vector3(Math.round(at.x / step) * step, Math.round(at.y / step) * step, Math.round(at.z / step) * step);
      if (half === key.shadow.camera.right && c.equals(key.target.position)) return;
      Object.assign(key.shadow.camera, { left: -half, right: half, top: far ? 700 : half, bottom: far ? -700 : -half }); key.shadow.camera.updateProjectionMatrix(); key.shadow.normalBias = Math.max(0.05, half / 900);
      const way = key.position.clone().sub(key.target.position); key.target.position.copy(c); key.position.copy(c).add(way); key.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true;
    },
    set({ sun, moon, cloud, gloom, haze }) {
      const up = Math.asin(sun.y) * 57.3, day = step(up, -5, 9), dusk = step(up, -13, -1) * (1 - step(up, 1, 11)), grey = Math.min(1, cloud * 0.55 + gloom * 0.5) * step(up, -6, 6);
      [u.zenith, u.horizon].forEach((x, i) => x.value.copy(TONES.night[i]).lerp(TONES.day[i], day).lerp(TONES.dusk[i], dusk * 0.85 * (1 - Math.max(gloom, cloud * 0.55, haze) * 0.85)).lerp(TONES.grey[i], grey * 0.85).multiplyScalar(1 - gloom * 0.25));
      u.sun.value.copy(sun); u.moon.value.copy(moon); u.cloud.value = cloud; u.haze.value = haze; u.light.value = day; u.stars.value = 1 - step(up, -14, -4);
      u.glow.value.set('#ffb070').lerp(C('#fff3d6'), step(up, 4, 25)).multiplyScalar(step(up, -10, 2));
      const bright = step(up, -3, 9), moonlight = (1 - bright) * mix(0.35, 0.95, step(moon.y, 0.02, 0.3));
      const from = up > -1.5 ? sun : moon.y > 0.1 ? moon : new THREE.Vector3(0.3, 0.9, 0.3);
      key.intensity = (up > -1.5 ? 3.2 * bright : moonlight * 1.25) * (1 - cloud * 0.55) * (1 - gloom * 0.6);
      key.color.set(up > -1.5 ? '#ffb070' : '#9db7ff').lerp(C(up > -1.5 ? '#ffe3b8' : '#8c98d6'), step(up, 1, 22));
      key.position.copy(key.target.position).addScaledVector(from, 1200);
      fill.color.copy(u.zenith.value).lerp(C('#fff4e4'), mix(0.35, 0.85, day)); fill.intensity = mix(1.3, 1.9, day) + dusk * .7 * (1 + cloud * 0.35);
      scene.fog.color.copy(u.horizon.value); const thick = 1 - (1 - haze) ** 3; scene.fog.near = mix(900, 0, thick); scene.fog.far = mix(8000, 300, thick);
      if (last.distanceTo(from) > 0.006) { last.copy(from); renderer.shadowMap.needsUpdate = true; }
      const now = [up.toFixed(0), cloud.toFixed(1), gloom.toFixed(1)].join();
      if (now !== mark) {                 // reflections: a small copy of the sky, only when it has changed
        mark = now; const room = new THREE.Scene(), copy = new THREE.Mesh(dome.geometry, dome.material); copy.scale.setScalar(0.01); room.add(copy);
        const next = pmrem.fromScene(room, 0, 0.1, 100); env?.dispose(); env = next; scene.environment = env.texture; scene.environmentIntensity = mix(0.45, 0.16, day);
      }
      return { night: 1 - step(up, -7, 3), day };
    },
    tick(camera, t) { dome.position.copy(camera.position); u.time.value = t; },
  };
}
