import * as T from 'three'
import type {Region} from '../../../world/land/terrain.ts'
import {joiner} from '../../parts/house-kit.ts'
import type {Kit} from '../../shops/shop-room.ts'
import {planted,trees,undergrowth,type Planting} from './grove.ts'
import {coast,crag,type Land,type Spot} from './landforms.ts'
import type {ArenaTheme} from './themes.ts'

// Just a small landing to stand on. Nothing is built in front of it.
function jetty(k:Kit,{wood,trim}:ArenaTheme){
 for(let i=0;i<9;i++)k.box(wood,.03*Math.sin(i*4),.42,-.28+i*.5,3.3,.14,.47,{ry:.012*Math.sin(i*7)},.08)
 for(const s of [-1,1]){k.box(wood,s*1.45,.26,1.5,.2,.2,4.7);for(const z of [-.55,1.6,3.6]){k.pole(wood,s*1.62,-.3,z,.13,1.9);k.pole(trim,s*1.62,.72,z,.15,.12);for(let j=0;j<3;j++)k.pole(0xe4cd9c,s*1.62,.5+j*.05,z,.165,.045)}}
 for(const s of [-1,1])for(const [a,b] of [[-.55,1.6],[1.6,3.6]] as const)k.tube(0xe4cd9c,.035,[[s*1.62,.56,a],[s*1.66,.4,(a+b)/2],[s*1.62,.56,b]],8)
 // A bucket and a tackle box, kept clear of the line.
 k.pole(trim,-1.05,.68,.75,.23,.4);k.pole(0xe8f7fa,-1.05,.89,.75,.19,.03);k.tube(0xb9b3a4,.018,[[-1.28,.86,.75],[-1.05,1.13,.75],[-.82,.86,.75]],8)
 k.box(0xc75b45,1.02,.62,1.15,.62,.28,.4);k.box(0xffe2a8,1.02,.78,1.15,.66,.06,.44);k.box(0xe0b05a,1.02,.72,.94,.12,.09,.03)
}
const roll=(i:number,j=0)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v)}
const skin=({tints,bed,rock,shore}:ArenaTheme)=>{
 const turf:Partial<Record<typeof shore,[number,number]>>={isles:[0x86c766,0x5da657],volcano:[0x6a4a4c,0x4a3340],cloud:[0xb9e2a4,0x8fd0b0],ice:[0xffffff,0xd8eff6],jungle:[0x86b946,0x3f8f50],coral:[0x9b7fdc,0x5a68b0],dune:[0xf0c47c,0xdca45c],autumn:[0xe2ab52,0xb9793c],moon:[0xb9b1dc,0x8f86c0]}
 const [grass,deepGrass]=turf[shore]??[tints[0]!,tints[1]!];return {sand:bed,grass,deepGrass,rock}
}
const ground=(land:Land)=>{const m=new T.Mesh(land.geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.95}));m.receiveShadow=true;m.name='arena-coast';return m}
const stand=(land:Land,spots:readonly Spot[],size:number):Planting[]=>spots.map((p,i)=>({x:p.x,z:p.z,y:land.height(p.x,p.z)+.42*size,s:size*(.82+.36*roll(i,4)),turn:i*2.4}))
export function landing(theme:ArenaTheme){const k=joiner(1201);jetty(k,theme);return k.bake('arena-near')}
// Two banks frame the water. They open out with distance, so nothing on them
// ever crosses the lane the fish runs in.
export function banks(theme:ArenaTheme,region:Region){
 const root=new T.Group(),colors=skin(theme),stones:Planting[]=[];root.name='arena-banks'
 const grown:Planting[]=[],green:Planting[]=[]
 for(const s of [-1,1]){
  const spots=([[13.6,-9],[16.6,-13.5],[15.4,-18.5],[20.5,-17],[18.6,-23],[23,-22]] as const).map(([x,z],i)=>({x:s*(x+roll(i,s+2)),z:z+1.6*roll(i,s+5)-(s>0?1.5:0),r:2.6}))
  const land=coast(s*20.5,-14.5,11,15,1.5,colors,s*4+7,spots,46);root.add(ground(land));grown.push(...stand(land,spots,.52))
  for(let i=0;i<22;i++){const z=-1-roll(i,s+9)*24,x=s*(10.9+roll(i,s+11)*8+Math.max(0,-z-8)*.12),y=land.height(x,z);if(y>.35)green.push({x,y:y-.02,z,s:1.5+1.1*roll(i,3),turn:i*1.7})}
  for(let i=0;i<13;i++){const z=1-i*1.9-roll(i,s+20),x=s*(9.7+1.1*roll(i,s+21)+.045*z*z*.18);stones.push({x,y:-.35+.3*roll(i,7),z,s:.55+.8*roll(i,s+23),turn:i*2.1})}
 }
 root.add(trees(region,grown),undergrowth(region,green))
 ;[2,9].forEach((seed,j)=>root.add(planted(crag(1.15,.8,.95,theme.rock,colors.grass,seed,2,20),stones.filter((_,i)=>i%2===j),'arena-stone',new T.MeshStandardMaterial({vertexColors:true,roughness:.9}))))
 return root
}
export function farShore(theme:ArenaTheme,region:Region,few:boolean){
 const root=new T.Group(),colors=skin(theme),grown:Planting[]=[];root.name='arena-shore'
 const parts=theme.shore==='isles'?[[-26,-45,11,5.5,1.5,6],[25,-47,14,6,1.9,7],[0,-52,7.5,4,1.4,3]]:theme.shore==='cloud'?[[-24,-46,12,5,1.7,6],[20,-50,15,5,2,7]]:[[-27,-43,27,7,1.7,10],[27,-45,27,7,2,10]]
 parts.forEach(([x,z,w,d,top,n],j)=>{
  const count=few?Math.ceil(n!*.6):n!,spots=Array.from({length:count},(_,i)=>({x:x!+w!*1.5*((i+.5)/count-.5)+1.2*roll(i,j),z:z!-d!*.25+d!*.45*(roll(i,j+3)-.5),r:3.4})).filter(p=>theme.shore!=='isles'||!(Math.abs(p.x+21)<3.4||p.x>17&&p.x<31&&p.z>-48.5))
  const land=coast(x!,z!,w!,d!,top!,colors,j*5+2,spots,few?40:64);root.add(ground(land));grown.push(...stand(land,spots,.62))
 })
 root.add(trees(region,grown));return root
}
