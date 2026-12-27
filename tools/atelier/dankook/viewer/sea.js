// The sea round Dankook Island: depth-tinted water, moving swell, foam that runs up the beach.
import * as THREE from 'three';

/** Ground height just around sea level, read from the island mesh on its 5 m grid. */
function depths(parts, level) {
  const box = new THREE.Box3(); for (const m of parts) box.expandByObject(m);
  const w = Math.round((box.max.x - box.min.x) / 5) + 1, h = Math.round((box.max.z - box.min.z) / 5) + 1, data = new Uint8Array(w * h);
  for (const m of parts) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) data[Math.round((p.getZ(i) - box.min.z) / 5) * w + Math.round((p.getX(i) - box.min.x) / 5)] = THREE.MathUtils.clamp((p.getY(i) - level + 8) / 12 * 255, 0, 255); }
  const map = new THREE.DataTexture(data, w, h, THREE.RedFormat); map.magFilter = map.minFilter = THREE.LinearFilter; map.unpackAlignment = 1; map.needsUpdate = true;
  return { map, box: new THREE.Vector4(box.min.x - 2.5, box.min.z - 2.5, w * 5, h * 5) };
}

export function sea(scene, sky, ground, level) {
  const { map, box } = depths(ground, level), s = sky.uniforms;
  const u = { bed: { value: map }, box: { value: box }, zenith: s.zenith, horizon: s.horizon, sun: { value: new THREE.Vector3() }, shine: { value: new THREE.Color() }, light: s.light, time: s.time, swell: { value: 0.5 }, rain: { value: 0 }, ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog) };
  const water = new THREE.Mesh(new THREE.CircleGeometry(5900, 64).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: u, transparent: true, fog: true,
    vertexShader: 'varying vec3 w;\n#include <fog_pars_vertex>\nvoid main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; vec4 mvPosition = viewMatrix * p; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `varying vec3 w; uniform sampler2D bed; uniform vec4 box; uniform vec3 zenith, horizon, sun, shine; uniform float light, time, swell, rain;
    #include <fog_pars_fragment>
    float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    float waves(vec2 p){ float t = time; return noise(p * .035 + vec2(t * .06, t * .04)) * 2.2 + noise(p * .11 - vec2(t * .12, -t * .07)) * .8 + noise(p * .37 + vec2(t * .3, t * .22)) * .26 + noise(p * 1.4 - t * .6) * (.05 + rain * .12); }
    void main(){ vec2 uv = (w.xz - box.xy) / box.zw; float deep = 8.;
      if (all(greaterThan(uv, vec2(0.))) && all(lessThan(uv, vec2(1.)))) deep = 8. - texture2D(bed, uv).r * 12.;
      vec3 eye = cameraPosition - w; float far = length(eye); eye /= far; float e = .6 + far * .004, k = (.5 + swell) / (1. + far * .0012);
      float a = waves(w.xz); vec3 n = normalize(vec3((a - waves(w.xz + vec2(e, 0.))) / e * k, 1., (a - waves(w.xz + vec2(0., e))) / e * k));
      float f = .03 + .97 * pow(1. - max(dot(n, eye), 0.), 5.); vec3 r = reflect(-eye, n);
      vec3 lit = mix(vec3(.10, .14, .24), vec3(1.), light), body = mix(vec3(.16, .62, .60), vec3(.012, .16, .25), smoothstep(.2, 6.5, deep)) * lit * mix(1., .75, rain);
      vec3 c = mix(body, mix(horizon, zenith, pow(max(r.y, 0.), .55)), clamp(f, 0., .85)); c += shine * pow(max(dot(r, sun), 0.), 260.) * 2.2;
      float run = sin(deep * 3.2 + time * .9 + noise(w.xz * .08) * 5.), edge = smoothstep(1.7, .1, deep) * smoothstep(.15, .9, run + noise(w.xz * .7 + time * .3) * .7 - .25) + smoothstep(.35, .0, deep) * .8;
      float cap = smoothstep(2.45, 2.9, a) * swell * smoothstep(900., 200., far); float foam = clamp(edge + cap * .7, 0., 1.);
      c = mix(c, vec3(.93, .97, .98) * lit, foam * .85); gl_FragColor = vec4(c, max(foam * .9, smoothstep(-.1, 2.8, deep) * .55 + .42 * smoothstep(1., 6., deep)));
      if (deep > 6.) gl_FragColor.a = 1.;
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }` }));
  water.position.y = level; water.renderOrder = 2; scene.add(water);
  return { set({ wind, rain }) { u.swell.value = THREE.MathUtils.clamp(wind / 28, 0.12, 1.1); u.rain.value = rain; u.sun.value.copy(sky.key.position).sub(sky.key.target.position).normalize(); u.shine.value.copy(sky.key.color).multiplyScalar(sky.key.intensity / 3); } };
}
