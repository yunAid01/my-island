import type * as T from 'three'
import {hallBenches,hallCourts,hallLamps,hallRails,hallTubs,streetSign} from '../../world/harbor-town/cape-halls.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import {terrainMesh} from '../land/garden-terrain-sample.ts'
import {joiner} from '../parts/house-kit.ts'
import {wallSign} from '../shops/shop-room.ts'
import {group} from '../pets/toys.ts'
import {blue,brass,lampPost,lamps,railing,stone,timber,turned} from './masonry.ts'

// The harbour's blue tiles, rope rails and lamps carried on to the two halls.
const lift=.04
export function capeHalls(home:T.Object3D){
 const root=group(home as T.Group),k=joiner(941),glow=lamps(),ground=terrainMesh(false)
 root.name='cape-halls';root.scale.set(1/span,1/rise,1/span)
 for(const c of hallCourts){
  // The floor itself is laid with the road; a wave of blue tiles is let into it.
  const from=c.left+3.2,to=c.right-2,n=Math.round((to-from)/.42)
  k.within(0,lift,0,{},()=>{
   for(let i=0;i<n;i++)k.box(i%5?blue.roof:brass,from+(i+.5)*(to-from)/n,.004,c.front-1.9+.16*Math.sin(i*.62),.33,.02,.15,{ry:-.24*Math.cos(i*.62)})
  })
 }
 for(const line of hallRails)line.slice(1).forEach(([x,z],i)=>{
  const [a,b]=line[i]!,y=Math.min(ground(a,b),ground(x,z))
  k.within(0,y-.02,0,{},()=>railing(k,a,b,x,z))
 })
 // Tubs of blue and white flowers, and benches to sit on by the doors.
 for(const [x,z] of hallTubs)k.within(x,lift,z,{},()=>{
  turned(k,stone.white,0,0,0,[[.42,0],[.5,.1],[.52,.46],[.6,.52],[.6,.6],[.5,.6],[.48,.52]],16);turned(k,blue.roof,0,.24,0,[[.522,0],[.53,.1]],16)
  k.ball(0x5f9a55,0,.56,0,.48,.32,.48)
  for(let i=0;i<13;i++){const a=i*2.4,r=.1+.36*Math.sqrt(i/13);k.ball(i%3?i%3>1?0xfffdf4:blue.light:0xf6c85f,r*Math.cos(a),.56+.33*Math.sqrt(1-(r/.52)**2),r*Math.sin(a),.085)}
 })
 for(const [x,z] of hallBenches)k.within(x,lift,z,{},()=>{
  for(const s of [-.72,.72])k.box(stone.white,s,.21,0,.22,.42,.5,undefined,.03)
  for(const d of [-.16,.0,.16])k.box(timber,0,.45,d,1.9,.07,.14,undefined,.015)
 })
 const s=streetSign,foot=ground(s.x,s.z)
 k.within(s.x,foot,s.z,{ry:s.turn},()=>{
  for(const a of [-s.half,s.half]){turned(k,stone.white,a,-.2,0,[[.3,0],[.3,.34],[.18,.48],[.16,.7]],12);k.pole(blue.deep,a,1.45,0,.07,2.3);k.ball(brass,a,2.66,0,.11)}
  k.box(blue.roof,0,2.02,0,s.half*2-.1,.86,.14,undefined,.04);k.box(brass,0,1.52,0,s.half*2,.06,.08)
 })
 for(const [side,turn] of [[1,0],[-1,Math.PI]] as const){
  const board=group(root,s.x,foot,s.z);board.rotation.y=s.turn+turn
  wallSign(board,'문화의 거리',2.3,.62,0,2.02,.085,['#fffaf0','#e9b44a','#23508a']).name='culture-street-sign-'+side
 }
 for(const [x,z] of hallLamps)lampPost(k,glow,x,z)
 root.add(k.bake('cape-halls',true));glow.light(root)
}
