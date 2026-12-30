import type {Region} from '../../world/land/terrain.ts'

// Roster order is also encounter order. Each row has its own outline,
// mantle, accent, secondary shadow and eye light.
export const bestiary={
 home:[
  ['burr',0xae6633,0x98cd4e,0x6b3d2d,0xfab240],
  ['finch',0x1f9980,0xc2e357,0x315879,0xffa639],
  ['spring',0xffecc3,0xf27172,0xce6c61,0x3bae86]],
 lava:[
  ['golem',0x634449,0xf89038,0x34283c,0xffe054],
  ['bat',0x713863,0xfa6537,0x3d264b,0xffbc43],
  ['ember',0xb63e35,0xe28e35,0x4a2538,0xffd23c]],
 sky:[
  ['ram',0x7776a9,0xf5be59,0x393451,0x52e2ef],
  ['ray',0x5b9fdf,0xf0fcff,0x3652a3,0xffc95c],
  ['storm',0x3a9995,0xe6bf65,0x243e6c,0xff774c]],
 ice:[
  ['frost',0x76aaca,0x537daa,0x263d63,0x80fcff],
  ['owl',0xc7e8ff,0x7c7cc5,0x4a5183,0xf9b432],
  ['vixen',0xd6ebfa,0x69daca,0x645d9e,0x2997d8]],
 amazon:[
  ['moss',0x32805d,0xaec258,0x204843,0xffcd49],
  ['wasp',0x603d86,0xffbf3e,0x382653,0xffc049],
  ['frog',0xf1b634,0xd36337,0x164f49,0xffe570]],
 deep:[
  ['puffer',0xe9795e,0xfab759,0xc3475f,0x6ce4ef],
  ['horse',0x3db7cb,0xff8db8,0x5351aa,0xffdc54],
  ['whale',0x394e85,0xe58775,0x16366f,0x59e2da]],
 desert:[
  ['fennec',0xd6864a,0x9b4136,0x703139,0x48d3d6],
  ['glass',0x2ba6a4,0xffeb97,0x196181,0xf06f66],
  ['scarab',0x156f92,0xffb02e,0x303968,0x7ef0cc]],
 squirrel:[
  ['acorn',0x995737,0xc79448,0x6c3231,0x73d893],
  ['maple',0xc44f32,0xf9ad32,0x97353a,0x73d393],
  ['hazel',0xdb7433,0xffbd4b,0x91412d,0x68ecd8]],
 moon:[
  ['sentinel',0x7361a6,0x79def6,0x3f326b,0xa7f7ff],
  ['moth',0x8274da,0xffe56c,0x3d3281,0xaef6fa],
  ['hare',0xe4dbff,0x917ad8,0x43386c,0x40c8d7]]
} as const satisfies Record<Region,readonly (readonly [string,number,number,number,number])[]>
// Rank is already fixed by the encounter. Heavy opponents have their own
// anatomy, independent of the scale and pace applied by the world.
const guardians={
 lava:['basalt',0x554757,0xff7731,0x292438,0xffdf74],
 sky:['ibex',0xe8ebdb,0xe5ab50,0x374262,0x76dfeb],
 ice:['bison',0x5882a4,0x9cebf1,0x283958,0xc1ffff],
 amazon:['grove',0x735443,0xa7bf4e,0x333632,0xffdb6a],
 deep:['reef',0x276077,0xffaf60,0x18354b,0x73ede2],
 desert:['dune',0xb56738,0xf0ba6d,0x532e3b,0x8eeee2],
 squirrel:['briar',0x9e5b32,0xe6b05e,0x4e302c,0x9bd26a],
 moon:['monolith',0x696383,0x89e6dd,0x302945,0xd6ffff]
} as const
export type Species=typeof bestiary[Region][number]|typeof guardians[keyof typeof guardians]
export function species(id:Region,variant:number,heavy:boolean):Species{
 return heavy&&id!=='home'?guardians[id]:bestiary[id][variant===1?1:variant===2?2:0]
}
export type Breed=Species[0]
export const ink=0x29203c,ivory=0xfff4d9,white=0xfffefa,gold=0xffc342
export const sides=[-1,1] as const
export const dragon=(b:Breed)=>b==='storm'||b==='ember'
export const stone=(b:Breed)=>b==='golem'||b==='sentinel'||b==='basalt'||b==='monolith'
export const hare=(b:Breed)=>b==='spring'||b==='hare'
