// The surface feel of 꾸익섬 itself: the same grain tile, the same strengths, the same lawn, read from the game's own files.
import { grainTile } from '../../../../src/render/parts/material-grain.ts';
import { lawnNoise, lawnShading } from '../../../../src/render/land/meadow-shading.ts';

const STONE = /^(brick|cobble|cast-rock|rock|slate|terracotta|granite|stone|beige|sand|paving|concrete|roof|red-roof|mint-roof)/, WOOD = /^(timber|wood|deck|half-timber|shingle|bark)/, CLOTH = /^(cloth|canvas|flag|pennant|awning)/, STRAW = /^(thatch|hedge|fur|.*-hide|giraffe)/;
// uv and strength as in src/render/parts/material-grain.ts. Pale walls stay plaster: only darker browns show the rings of wood.
const KINDS = {
  paint: { uv: 'vec2(p.x+.45*p.z,p.y+p.z*.81)*vec2(.54,1.06)', tone: 'mix(g.g*.31,g.r*.55,smoothstep(.015,.15,diffuseColor.r-diffuseColor.g)*smoothstep(.008,.12,diffuseColor.g-diffuseColor.b)*smoothstep(.7,.4,diffuseColor.r))', rough: 0.78 },
  timber: { uv: 'vec2(p.x+.45*p.z,p.y+p.z*.81)*vec2(.54,1.06)', tone: 'g.r*.55', rough: 0.78 },
  stone: { uv: 'vec2(p.x+.6*p.z,p.y-.69*p.z)*1.28', tone: 'g.g*.43', rough: 0.88 },
  cloth: { uv: 'vec2(p.x+.58*p.z,p.y-.6*p.z)*2.2', tone: 'g.a*.42', rough: 0.91 },
  leaf: { uv: 'vec2(p.x+.71*p.z,p.y-.37*p.z)*1.84', tone: 'g.b*.3', rough: 0.92 },
  fur: { uv: 'vec2(p.x+.71*p.z,p.y-.37*p.z)*1.84', tone: 'g.b*.54', rough: 0.93 },
};
export const kindOf = (name) => STONE.test(name) ? 'stone' : WOOD.test(name) ? 'timber' : CLOTH.test(name) ? 'cloth' : STRAW.test(name) ? 'fur' : 'paint';
export const roughOf = (kind) => KINDS[kind].rough;

/** Shader pieces for one finish. Measured in metres along the thing itself, so a turning ride keeps its grain. */
export function grainOf(kind) {
  const { uv, tone } = KINDS[kind];
  return {
    uniforms: { islandGrain: { value: grainTile() } },
    vertex: `{ vec3 p = position * vec3(length(mw[0].xyz), length(mw[1].xyz), length(mw[2].xyz)); grainUV = ${uv}; }`,
    colour: `vec4 g = texture2D(islandGrain, grainUV) - .5; float grainTone = ${tone}; diffuseColor.rgb *= 1. + grainTone;`,
    rough: 'roughnessFactor = clamp(roughnessFactor - grainTone * .56, .12, 1.);',
  };
}
export const ground = { uniforms: () => ({ islandGrain: { value: grainTile() } }), noise: lawnNoise };
/** 꾸익섬's lawn wherever `grass` is 1; its layered rock wherever `cliff` is 1. */
export const LAWN = `{ vec2 p = wp.xz; vec3 q = fract(vec3(floor(p * 19.), p.x > 0. ? 1. : 0.) * .1031); q += dot(q, q.yzx + 33.33); float grain = fract((q.x + q.y) * q.z) - .5, fade = 1. - smoothstep(.08, .38, length(fwidth(p)));
  float landHeight = 1., landSlope = 1. - grass; ${lawnShading('texture2D(islandGrain,p*1.28).g*.43-.215')} diffuseColor.rgb *= 1. + .12 * grass; }`;
export const STRATA = `{ vec2 p = wp.xz; float bed = wp.y * 3.3 + .42 * sin(.83 * p.x + .6 * sin(1.3 * p.y)) + .24 * sin(2.1 * p.y - p.x), layer = fract(bed), band = fract(sin(floor(bed) * 91.7) * 437.1), fine = 1. - smoothstep(.25, .9, fwidth(bed));
  float strata = (.24 * band - .12) - .24 * smoothstep(.7, .97, layer) + .14 * smoothstep(.0, .06, layer) * (1. - smoothstep(.06, .24, layer)), crack = 1. - smoothstep(.0, .06, abs(sin(p.x * 3.7 + sin(bed * 1.3) * .8 + p.y * 2.9)));
  diffuseColor.rgb *= 1. + cliff * fine * (strata - .16 * crack * step(.5, band)); }`;
