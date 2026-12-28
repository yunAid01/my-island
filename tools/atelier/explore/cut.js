// A soft round window through whatever stands between the eye and the walker, so a roof or a tree never hides them.
import * as THREE from 'three';

export const cut = { cutEye: { value: new THREE.Vector3() }, cutWho: { value: new THREE.Vector3() }, cutSize: { value: 0 } };
export function see(shader) {                              // the fragment shader already knows `wp`, its place in the world
  Object.assign(shader.uniforms, cut);
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 cutEye, cutWho; uniform float cutSize;').replace('#include <map_fragment>', `if (cutSize > 0. && wp.y > cutWho.y - .7) {
      vec3 way = cutWho - cutEye; float along = dot(wp - cutEye, way) / dot(way, way), off = length(wp - cutEye - way * along), wide = cutSize * smoothstep(1., .8, along) + .15;
      vec2 px = mod(floor(gl_FragCoord.xy), 4.); vec2 a = mod(px, 2.), b = floor(px * .5); float grain = (4. * mod(2. * a.x + 3. * a.y, 4.) + mod(2. * b.x + 3. * b.y, 4.)) / 16.;
      if (along > 0. && along < .97 && off < wide * (1. + .16 * grain)) discard;
    }
    #include <map_fragment>`);
}
