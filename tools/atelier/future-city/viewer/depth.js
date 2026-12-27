// Contact shade: corners, window reveals, eaves and the undersides of trees darken softly, worked out from the depth picture.
import * as THREE from 'three';
import { light } from '../../dankook/viewer/cargo.js';

const quad = 'varying vec2 uv0; void main(){ uv0 = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const COMMON = `varying vec2 uv0; uniform sampler2D depth; uniform vec2 size; uniform mat4 lens, back;
  vec3 at(vec2 p){ vec4 v = back * vec4(vec3(p, texture2D(depth, p).r) * 2. - 1., 1.); return v.xyz / v.w; }`;

export function contact(renderer, scene, camera) {
  if (light) return { size() {}, draw() { renderer.render(scene, camera); } };
  const colour = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
  const shade = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
  const u = { depth: { value: colour.depthTexture }, size: { value: new THREE.Vector2() }, lens: { value: camera.projectionMatrix }, back: { value: camera.projectionMatrixInverse }, picture: { value: colour.texture }, shade: { value: shade.texture } };
  const pass = (fragmentShader) => new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, vertexShader: quad, fragmentShader, depthTest: false, depthWrite: false }));
  const look = pass(`${COMMON}
    void main(){ vec3 p = at(uv0); float far = -p.z; if (far > 420.) { gl_FragColor = vec4(1.); return; }
      vec2 px = 1. / size; vec3 l = at(uv0 - vec2(px.x, 0.)), r = at(uv0 + vec2(px.x, 0.)), d = at(uv0 - vec2(0., px.y)), t = at(uv0 + vec2(0., px.y));
      vec3 dx = abs(r.z - p.z) < abs(p.z - l.z) ? r - p : p - l, dy = abs(t.z - p.z) < abs(p.z - d.z) ? t - p : p - d, n = normalize(cross(dx, dy));
      float spin = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832, dark = 0., reach = 1.5 + far * .012;
      for (int i = 0; i < 14; i++) { float k = (float(i) + .5) / 14., a = spin + float(i) * 2.39996; vec2 o = vec2(cos(a), sin(a)) * reach * k * vec2(lens[0][0], lens[1][1]) * .5 / far;
        vec3 v = at(clamp(uv0 + o, .001, .999)) - p; float m = length(v); dark += max(0., dot(n, v / max(m, 1e-4)) - .12 - .0015 * far) * smoothstep(reach * 1.7, reach * .4, m); }
      gl_FragColor = vec4(vec3(clamp(1. - dark / 14. * 2.3, 0., 1.)), 1.); }`);
  const join = pass(`${COMMON} uniform sampler2D picture, shade;
    void main(){ float z = at(uv0).z, sum = 0., all = 0.;
      for (int i = 0; i < 16; i++) { vec2 q = uv0 + (vec2(mod(float(i), 4.), floor(float(i) / 4.)) - 1.5) / size; float w = 1. / (.02 + abs(at(q).z - z) / max(1., -z) * 30.); sum += texture2D(shade, q).r * w; all += w; }
      float a = mix(1., sum / all, smoothstep(420., 160., -z)); vec3 c = texture2D(picture, uv0).rgb; c *= mix(vec3(.40, .34, .33), vec3(1.), a);      // shade stays warm
      gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }`);
  const stage = new THREE.Scene(), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); look.frustumCulled = join.frustumCulled = false; stage.add(look, join);
  return {
    size(w, h) { const k = renderer.getPixelRatio(), x = Math.floor(w * k), y = Math.floor(h * k), half = k > 1.2 ? 2 : 1; colour.setSize(x, y); shade.setSize(Math.ceil(x / half), Math.ceil(y / half)); u.size.value.set(shade.width, shade.height); },
    draw() {
      renderer.setRenderTarget(colour); renderer.render(scene, camera);
      look.visible = true; join.visible = false; renderer.setRenderTarget(shade); renderer.render(stage, flat);
      look.visible = false; join.visible = true; renderer.setRenderTarget(null); renderer.render(stage, flat);
    },
  };
}
