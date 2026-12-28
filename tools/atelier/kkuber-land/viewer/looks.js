// One set of switches for every campus material: snow on top faces, rain wetness, lit windows, trees in the wind.
import * as THREE from 'three';
import { see } from '../../explore/cut.js';

export const looks = { snow: { value: 0 }, wet: { value: 0 }, night: { value: 0 }, time: { value: 0 }, wind: { value: 0.2 }, zenith: { value: new THREE.Color('#4aaee6') }, horizon: { value: new THREE.Color('#b8ecf0') } };

// Close to the eye the painted map gains its real grain: blades, asphalt chips, 22 x 11 cm bricks, honey slabs like those of the home island.
// A leaf card seen nearly edge-on smears into long blades: up close it thins out leaf by leaf instead.
const EDGE = `float away = distance(wp, cameraPosition);
      if (away < 45.) { float turn = abs(dot(normalize(cross(dFdx(wp), dFdy(wp))), (cameraPosition - wp) / away)); if (turn < (.3 + .2 * soft(wp * 3.5)) * smoothstep(45., 30., away)) discard; }
      `;
const PAVE = `{ vec3 b = diffuseColor.rgb; float far = distance(wp, cameraPosition), near = smoothstep(75., 6., far), fine = smoothstep(26., 5., far);
  float grass = smoothstep(.93, 1.03, b.g / max(b.r, .001)) * smoothstep(1.7, 2.4, b.g / max(b.b, .001)), red = smoothstep(1.45, 2., b.r / max(b.g, .001)) * (1. - grass), grey = (1. - grass) * (1. - red) * smoothstep(1.3, 1.2, b.r / max(b.b, .001)), slab = (1. - grass) * (1. - red) * (1. - grey);
  float blade = soft(vec3(wp.x * 26., time * .3, wp.z * 26.)) * .6 + soft(wp * vec3(9., 1., 9.)) * .4, patchy = soft(wp * vec3(.35, .1, .35));
  vec3 lawn = b * mix(vec3(1.), vec3(1.14, 1.04, .8), patchy) * (1. + (blade - .5) * .62 * near) * (.94 + .12 * patchy);
  float chip = cell(floor(wp * 48.)); vec3 road = b * (1. + (chip - .5) * .2 * fine + (soft(wp * vec3(.7, .1, .7)) - .5) * .12);
  vec2 q = mat2(.7071, -.7071, .7071, .7071) * wp.xz, s = q / vec2(.22, .11); s.x += step(1., mod(floor(s.y), 2.)) * .5; vec2 e = abs(fract(s) - .5);
  float joint = max(smoothstep(.44, .48, e.x), smoothstep(.38, .46, e.y)), tone = cell(vec3(floor(s), 3.)); vec3 brick = b * (1. + (tone - .5) * .26 * near) * (1. - .3 * joint * fine);
  s = q / vec2(1.25, .66); s.x += step(1., mod(floor(s.y), 2.)) * .5; e = abs(fract(s) - .5); tone = cell(vec3(floor(s), 5.)); float seam = max(smoothstep(.465, .485, e.x), smoothstep(.44, .475, e.y));
  vec3 stone = b * mix(vec3(1.), mix(vec3(.93, .87, .8), vec3(1.07, 1.06, 1.04), tone), near) * (1. + (soft(vec3(q * 3.1, 2.)) - .5) * .13 * near) * mix(vec3(1.), vec3(.8, .69, .56), seam * near);
  diffuseColor.rgb = lawn * grass + road * grey + brick * red + stone * slab; }`;
// Glass gives back the sky above a soft line of trees, more at a glancing angle.
const MIRROR = `vec3 ray = normalize(wp - cameraPosition), back = reflect(ray, normalize(wn)); float edge = soft(vec3(back.xz * 7., 1.)) * .2 - .02, sheen = .16 + .7 * pow(1. - abs(dot(ray, normalize(wn))), 2.6);
  vec3 mirror = mix(vec3(.12, .15, .07), mix(horizon, zenith, pow(max(back.y, 0.), .6)), smoothstep(edge, edge + .07, back.y)) * sheen; diffuseColor.rgb *= (1. - sheen) * (.72 + .5 * soft(wp * .55));`;

// Hand-painted look: plaster and paint carry broad soft brush marks, timber its grain; both fade with distance.
const BRUSH = `{ float near = smoothstep(90., 8., distance(wp, cameraPosition)); diffuseColor.rgb *= mix(vec3(1.), mix(vec3(.93, .895, .86), vec3(1.05, 1.045, 1.03), soft(wp * vec3(1.3, .8, 1.3)) * .55 + soft(vec3(wp.x + wp.z, wp.y * 3.4, wp.x - wp.z) * vec3(1.7, 1., 1.7)) * .45), near); }`;
const GRAIN = `{ float near = smoothstep(60., 6., distance(wp, cameraPosition)); diffuseColor.rgb *= mix(1., .84 + .3 * soft(wp * vec3(9., 1.6, 9.)) * .6 + .3 * soft(wp * vec3(3., 14., 3.)) * .4, near); }`;

export function dress(material) {
  if (material.userData.dressed) return; material.userData.dressed = true;
  const name = material.name, glass = /^glass/.test(name), leaf = /^foliage/.test(name), lamp = name === 'lamp', liquid = /^(pool|pond|water|fall)/.test(name), earth = /ground|coast|terrain|land/.test(name), pave = name === 'campus-map';
  const whole = liquid || earth || pave;                  // ground and water are never cut open
  material.customProgramCacheKey = () => [glass, leaf, lamp, liquid, earth, pave, wood, paint].join();     // else three shares one shader between them all
  if (material.map) material.map.anisotropy = 8;
  const wood = /^(timber|wood|deck|half-timber|shingle)/.test(name), paint = !(glass || leaf || lamp || whole || /^campus-ground/.test(name));
  const deep = /^(brick|cobble|bark|rock|slate|shingle|terracotta|thatch|cast-rock)/.test(name) ? .5 : /^(granite|stone|beige|sand|paving|concrete)/.test(name) ? .3 : 0;
  if (material.map && deep) { material.bumpMap = material.map; material.bumpScale = deep; }     // joints and grain catch the light
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, looks);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wp, wn; uniform float time, wind;').replace('#include <begin_vertex>', `#include <begin_vertex>
      mat4 mw = modelMatrix;
      #ifdef USE_INSTANCING
        mw = modelMatrix * instanceMatrix;
      #endif
      ${leaf ? 'float ph = mw[3].x * .13 + mw[3].z * .17; transformed.x += sin(time * 1.5 + ph + position.y * .5) * position.y * .018 * wind; transformed.z += cos(time * 1.2 + ph) * position.y * .014 * wind;' : ''}
      wp = (mw * vec4(position, 1.)).xyz; wn = normalize(mat3(mw) * normal);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 wp, wn; uniform float snow, wet, night, time; uniform vec3 zenith, horizon;\nfloat cell(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }\nfloat soft(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0, 1); return mix(mix(mix(cell(i), cell(i + e.yxx), f.x), mix(cell(i + e.xyx), cell(i + e.yyx), f.x), f.y), mix(mix(cell(i + e.xxy), cell(i + e.yxy), f.x), mix(cell(i + e.xyy), cell(i + 1.), f.x), f.y), f.z); }')
      .replace('#include <map_fragment>', `#include <map_fragment>
      ${earth ? `float cliff = smoothstep(.8, .62, wn.y), near = smoothstep(420., 60., distance(wp, cameraPosition));
      float broad = soft(wp * .09) * .6 + soft(wp * .31) * .4, grain = soft(wp * 1.7) * .55 + soft(wp * 6.3) * .45 * near + .22 * (1. - near);
      vec3 stone = mix(vec3(.30, .21, .14), vec3(.56, .44, .31), soft(vec3(wp.x * .12, wp.y * .9 + broad * 5., wp.z * .12)) * .65 + grain * .45); stone = mix(stone, vec3(.19, .26, .08), smoothstep(.56, .72, broad) * .75);
      diffuseColor.rgb = mix(diffuseColor.rgb * (.93 + grain * .14), stone, cliff); if (diffuseColor.g > diffuseColor.r) diffuseColor.rgb *= .92 + broad * .16;` : ''}
      ${leaf ? EDGE : ''}${pave ? PAVE : ''}${wood ? GRAIN : paint ? BRUSH : ''}${glass ? MIRROR : ''}
      ${liquid ? '' : `float up = smoothstep(.3, .8, wn.y); diffuseColor.rgb *= 1. - .32 * wet * (.4 + .6 * up); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.9, .93, .97), snow * up * ${leaf ? '.75' : '.94'});`}`)
      .replace('#include <normal_fragment_begin>', leaf ? 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;' : '#include <normal_fragment_begin>')
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${liquid ? '' : 'roughnessFactor = mix(roughnessFactor, .28, wet * smoothstep(.6, .95, wn.y) * .8);'}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${glass ? 'totalEmissiveRadiance += mirror * (1. - night * .9); float room = cell(floor(wp / vec3(6., 3.9, 6.)) + 7.); totalEmissiveRadiance += mix(vec3(1., .72, .38), vec3(.8, .9, 1.), step(.75, fract(room * 7.))) * night * step(.48, room) * (.8 + 1.1 * fract(room * 13.));' : ''}${lamp ? 'totalEmissiveRadiance += vec3(1., .78, .45) * (.05 + night * 3.);' : ''}`);
    if (!whole) see(s);
  };
}

/** Soft pools of light round every street lamp, drawn as additive points. */
export function halos(scene, spots) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, '#fff'); r.addColorStop(0.15, '#ffe2a8aa'); r.addColorStop(1, '#ffb04000'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const points = new THREE.Points(new THREE.BufferGeometry().setFromPoints(spots), new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), color: '#ffcf8a', size: 11, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  scene.add(points); return (night) => { points.visible = night > 0.05; points.material.opacity = night * 0.85; };
}
