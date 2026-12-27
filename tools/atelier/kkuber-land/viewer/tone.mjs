// Reuses ../dankook/viewer as it is and changes only values: the game's light and colours, this park's name and position.
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';

const CHANGES = {
  'heaven.js': [['lat: 37.32, lon: 127.1282', 'lat: 37.2935, lon: 127.202']],
  'ambience.js': [['`단국섬 · ', '`꾸버랜드 · ']],
  'sky.js': [
    ["day: [C('#2a6cbd'), C('#a9cfea')], grey: [C('#8b98a4'), C('#b8c1c8')]", "day: [C('#4aa8ee'), C('#b9ecf4')], grey: [C('#9dbbd0'), C('#cfdfe6')]"],
    ["new THREE.HemisphereLight('#fff', '#8a8468', 1)", "new THREE.HemisphereLight('#ecf7ff', '#ffdfc7', 1.5)"],
    ['scene.add(fill, key, key.target);', "const rim = new THREE.DirectionalLight('#ffedbe', 0.64); rim.position.set(-5, 4, -7); scene.add(rim); scene.add(fill, key, key.target);"],
    ['3.3 * bright', '2.16 * bright'], ["C(up > -1.5 ? '#fff1da'", "C(up > -1.5 ? '#ffedce'"],
    ["fill.color.copy(u.zenith.value).lerp(C('#ffffff'), 0.45); fill.intensity = mix(1.5, 1.25, day) * (1 + cloud * 0.35);", "fill.color.copy(u.zenith.value).lerp(C('#ecf7ff'), 0.45 + 0.55 * day); fill.intensity = mix(1.25, 1.5, day) * (1 + cloud * 0.12); rim.intensity = 0.64 * day;"],
    ['mix(0.9, 0.5, day)', 'mix(0.45, 0.12, day)'], ['mix(900, 0, thick)', 'mix(2600, 0, thick)'], ['mix(8000, 300, thick)', 'mix(9000, 300, thick)'],
    ['left: -640, right: 640, top: 560, bottom: -560', 'left: -760, right: 760, top: 700, bottom: -700'], ['key.target.position.set(60, 60, 0)', 'key.target.position.set(120, 40, 20)'],
  ],
  'sea.js': [
    ['mix(vec3(.16, .62, .60), vec3(.012, .16, .25), smoothstep(.2, 6.5, deep))', 'mix(vec3(.20, .80, .74), vec3(.015, .30, .44), smoothstep(.2, 7.5, deep))'],
    ['clamp(f, 0., .85)', 'clamp(f, 0., .5)'], ['vec3(.93, .97, .98) * lit, foam * .85', 'vec3(1.) * lit, foam * .92'],
  ],
  'looks.js': [
    ['mix(vec3(.17, .155, .135), vec3(.44, .41, .36)', 'mix(vec3(.40, .20, .11), vec3(.72, .45, .27)'], ['vec3(.13, .2, .07), smoothstep(.56, .72, broad) * .75', 'vec3(.24, .5, .1), smoothstep(.5, .66, broad) * .85'],
    ['(.72 + grain * .56)', '(.9 + grain * .2)'], ['diffuseColor.rgb *= .8 + broad * .42', 'diffuseColor.rgb *= .9 + broad * .2'], ['/^(pool|pond|water|fall)$/', '/^(pool|pond|water|fall)/'],
  ],
};

export const retoned = {
  name: 'retoned',
  setup(b) {
    b.onLoad({ filter: /dankook\/viewer\/\w+\.js$/ }, async ({ path }) => {
      let contents = await readFile(path, 'utf8');
      for (const [from, to] of CHANGES[basename(path)] ?? []) {
        if (!contents.includes(from)) throw new Error(`${basename(path)} no longer has: ${from}`);
        contents = contents.replace(from, () => to);
      }
      return { contents, loader: 'js' };
    });
  },
};
