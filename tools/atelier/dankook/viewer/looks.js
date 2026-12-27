// One set of switches for every campus material: snow on top faces, rain wetness, lit windows, trees in the wind.
import * as THREE from 'three';

export const looks = { snow: { value: 0 }, wet: { value: 0 }, night: { value: 0 }, time: { value: 0 }, wind: { value: 0.2 } };

export function dress(material) {
  if (material.userData.dressed) return; material.userData.dressed = true;
  const name = material.name, glass = /^glass/.test(name), leaf = /^foliage/.test(name), lamp = name === 'lamp', liquid = /^(pool|pond|water|fall)$/.test(name), earth = /ground|coast|terrain|land/.test(name);
  material.customProgramCacheKey = () => [glass, leaf, lamp, liquid, earth].join();     // else three shares one shader between them all
  if (material.map) material.map.anisotropy = 8;
  const deep = /^(brick|cobble|bark|rock|slate)/.test(name) ? .5 : /^(granite|stone|beige|sand|paving|concrete)/.test(name) ? .3 : 0;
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
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 wp, wn; uniform float snow, wet, night, time;\nfloat cell(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }\nfloat soft(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0, 1); return mix(mix(mix(cell(i), cell(i + e.yxx), f.x), mix(cell(i + e.xyx), cell(i + e.yyx), f.x), f.y), mix(mix(cell(i + e.xxy), cell(i + e.yxy), f.x), mix(cell(i + e.xyy), cell(i + 1.), f.x), f.y), f.z); }')
      .replace('#include <map_fragment>', `#include <map_fragment>
      ${earth ? `float cliff = smoothstep(.8, .62, wn.y), near = smoothstep(420., 60., distance(wp, cameraPosition));
      float broad = soft(wp * .09) * .6 + soft(wp * .31) * .4, grain = soft(wp * 1.7) * .55 + soft(wp * 6.3) * .45 * near + .22 * (1. - near);
      vec3 stone = mix(vec3(.40, .24, .12), vec3(.66, .43, .23), soft(vec3(wp.x * .12, wp.y * .9 + broad * 5., wp.z * .12)) * .65 + grain * .45); stone = mix(stone, vec3(.21, .40, .08), smoothstep(.56, .72, broad) * .75);
      diffuseColor.rgb = mix(diffuseColor.rgb * (.93 + grain * .14), stone, cliff); if (diffuseColor.g > diffuseColor.r * 1.12) diffuseColor.rgb *= .92 + broad * .16;` : ''}
      ${liquid ? '' : `float up = smoothstep(.3, .8, wn.y); diffuseColor.rgb *= 1. - .32 * wet * (.4 + .6 * up); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.9, .93, .97), snow * up * ${leaf ? '.75' : '.94'});`}`)
      .replace('#include <normal_fragment_begin>', leaf ? 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;' : '#include <normal_fragment_begin>')
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${liquid ? '' : 'roughnessFactor = mix(roughnessFactor, .28, wet * smoothstep(.6, .95, wn.y) * .8);'}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${glass ? 'float room = cell(floor(wp / vec3(6., 3.9, 6.)) + 7.); totalEmissiveRadiance += mix(vec3(1., .72, .38), vec3(.8, .9, 1.), step(.75, fract(room * 7.))) * night * step(.48, room) * (.8 + 1.1 * fract(room * 13.));' : ''}${lamp ? 'totalEmissiveRadiance += vec3(1., .78, .45) * (.05 + night * 3.);' : ''}`);
  };
}

/** Soft pools of light round every street lamp, drawn as additive points. */
export function halos(scene, spots) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, '#fff'); r.addColorStop(0.15, '#ffe2a8aa'); r.addColorStop(1, '#ffb04000'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const points = new THREE.Points(new THREE.BufferGeometry().setFromPoints(spots), new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), color: '#ffcf8a', size: 11, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  scene.add(points); return (night) => { points.visible = night > 0.05; points.material.opacity = night * 0.85; };
}
