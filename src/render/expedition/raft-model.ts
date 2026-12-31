import * as T from 'three'
import {railJoiner,turned,hoop} from '../island-rail/parts.ts'
import {litGlass} from '../parts/window-glow.ts'
import {stageFloor,stageHalf,raftLandings,type Landing} from '../../world/expedition/raft.ts'
import {expeditionHeight} from '../../world/travel/expedition-expansion.ts'
import {spanFor} from '../../world/land/scale.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import {tideLine} from '../../world/harbor/marina.ts'

const bark=0x9a6a43,pale=0xe8c48f,rope=0xd9b679,dark=0x6e4a30,moss=0x7fae58,leaf=0x4f9a52
/** Nine long logs over five short ones, roped together; the lower ones lie half in the water. */
export function raftModel(){
 const k=railJoiner(4021),lay={rx:Math.PI/2},r=.212
 for(let i=0;i<9;i++){
  const x=(i-4)*.424,long=5.4+.34*Math.sin(i*2.3)-(i===0||i===8?.3:0),z=.05*Math.cos(i*1.7),tone=[bark,0xa67549,0x8f6040][i%3]!
  const log=new T.CylinderGeometry(r*(.96+.05*Math.sin(i*1.9)),r,long,12);k.put(log,tone,x,-r+.02,z,lay,.03);log.dispose()
  // Pale sawn ends with one ring in each.
  for(const e of [-1,1]){turned(k,pale,x,-r+.02,z+e*(long/2+.004),[[0,.012],[r*.86,.012],[r*.93,0]],12,{rx:e*Math.PI/2});hoop(k,0xc79a63,x,-r+.02,z+e*(long/2+.014),r*.45,.012,undefined)}
 }
 for(const [n,z] of [-2.2,-1.1,0,1.1,2.2].entries()){
  const under=new T.CylinderGeometry(.225,.225,4+.16*Math.sin(n*2),12);k.put(under,n%2?0x855a3b:dark,0,-.6,z,{rz:Math.PI/2},.03);under.dispose()
  for(const e of [-1,1])turned(k,pale,e*(2+.08*Math.sin(n*2)),-.6,z,[[0,.012],[.2,.012],[.215,0]],12,{rz:-e*Math.PI/2})
 }
 // Rope round every pair of crossing logs, drawn tight over the top.
 for(const z of [-2.2,0,2.2])for(let i=0;i<9;i++)for(const d of [-.055,.03]){
  const loop=new T.TorusGeometry(r+.012,.024,5,12,Math.PI);k.put(loop,rope,(i-4)*.424,-r+.02,z+d,undefined,.04);loop.dispose()
 }
 // A woven mat to stand on and a coil of rope by the bow.
 for(let i=0;i<9;i++)k.box(i%2?0xf0cf8c:0xe4b96d,0,.026,-.98+i*.2,1.5,.02,.196,undefined,.03)
 for(const x of [-.77,.77])k.box(0xc45b45,x,.028,-.18,.09,.024,1.82)
 for(let i=0;i<3;i++)hoop(k,rope,0,.05+i*.062,-2.25,.24-i*.02,.036,{rx:Math.PI/2})
 // Lamp posts at the stern with a bunch of leaves, and a basket of fruit.
 for(const s of [-1,1]){
  k.pole(dark,s*1.6,.72,2.42,.06,1.48);k.pole(rope,s*1.6,.3,2.42,.075,.1);k.pole(dark,s*1.46,1.4,2.42,.035,.42,{rz:Math.PI/2})
  k.pole(0x4c3a2c,s*1.32,1.27,2.42,.012,.16);turned(k,0xc45b45,s*1.32,1.13,2.42,[[.05,.09],[.13,.03],[.14,0]],10);turned(k,0xc45b45,s*1.32,.86,2.42,[[.12,.02],[.13,-.02],[0,-.03]],10)
  for(let i=0;i<5;i++){const a=i*1.257;k.ball(i%2?leaf:moss,s*1.6+.13*Math.cos(a),1.5+.04*(i%2),2.42+.13*Math.sin(a),.13,.035,.07,{ry:-a})}
 }
 turned(k,0xc98f4e,1,.02,2.42,[[0,0],[.2,0],[.27,.2],[.24,.2],[.2,.06],[0,.06]],14);hoop(k,0xa8713a,1,.22,2.42,.255,.03,{rx:Math.PI/2})
 for(const [x,z,c] of [[-.1,0,0xf6a13c],[.09,.07,0xe8574a],[.02,-.1,0xf7cf4d],[.0,.02,0xf08a3a]] as const)k.ball(c,1+x,.24+(c===0xf08a3a?.09:0),2.42+z,.1)
 const raft=new T.Group();raft.name='river-raft'
 raft.add(k.bake('raft-logs'))
 const lamps=new T.InstancedMesh(new T.SphereGeometry(.115,12,8),undefined,2),m=new T.Matrix4()
 for(const [i,s] of [-1,1].entries())lamps.setMatrixAt(i,m.makeTranslation(s*1.32,1,2.42))
 litGlass(lamps,0xffdf9c,.25,1.5);lamps.name='raft-lamps';raft.add(lamps)
 return raft
}
/** The two landing stages in one mesh: planks that rise to the bank, posts down to the river bed, a sign. */
export function raftStages(seed:number){
 const k=railJoiner(4022),unit=spanFor('amazon')
 const bed=(x:number,z:number)=>expeditionHeight('amazon',x/unit,z/unit,seed)*rise
 for(const l of raftLandings(seed))stage(l)
 function stage(l:Landing){
  const at=(out:number)=>l.tip+l.side*out,edge=stageHalf+.08
  let end=0
  for(let i=0;i<30;i++){
   const out=.02+i*.27,y=stageFloor(seed,at(out),l.z);if(y===undefined)break
   const next=stageFloor(seed,at(out+.12),l.z)??y
   k.box([0xb98253,0xa87247,0xc6905e][(i*5)%3]!,at(out),y-.05,l.z+.03*Math.sin(i*2.7),.245,.1,edge*2,{rz:l.side*Math.atan2(next-y,.12)},.06);end=out
  }
  // Two beams under the boards, resting on posts that stand in the river bed.
  const flat=Math.min(end,3.4)
  for(const s of [-1,1]){
   const z=l.z+s*(stageHalf-.12)
   k.box(dark,at(flat/2),l.y-.19,z,flat,.18,.16)
   for(const out of [.12,1.75,3.3]){
    const low=Math.min(bed(at(out),z),l.y-.2)-.5,top=out<1?l.y+.95:l.y-.1,zz=out<1?l.z+s*(edge+.02):z
    k.pole(0x7b5236,at(out),(low+top)/2,zz,.11,top-low)
    if(out<1){k.pole(rope,at(out),l.y+.7,zz,.125,.13);k.ball(pale,at(out),top,zz,.115,.05,.115)}
   }
   // A rope rail from the mooring post to a post on the bank.
   const far=Math.min(end,4.4),y=stageFloor(seed,at(far),l.z)??l.y,zz=l.z+s*(edge+.02)
   const low=Math.min(y,bed(at(far),zz))-.4;k.pole(0x7b5236,at(far),(low+y+.95)/2,zz,.09,y+.95-low);k.pole(rope,at(far),y+.72,zz,.105,.1)
   k.tube(rope,.032,Array.from({length:7},(_,i)=>{const u=i/6;return [at(.12+(far-.12)*u),l.y+.7+(y+.02-l.y)*u-.2*Math.sin(Math.PI*u),zz] as const}),5)
   // Tyres of plaited rope keep the logs off the posts.
   hoop(k,0xc9a25f,at(-.03),l.y-.12,l.z+s*.85,.17,.05,{ry:Math.PI/2})
  }
  // A sign on the bank with a little raft on it, seen on the way down.
  const sx=at(end+.5),sz=l.z-stageHalf-.75,sy=bed(sx,sz)
  k.within(sx,sy,sz,{ry:l.side*Math.PI/2},()=>{
   k.pole(dark,0,.75,0,.075,1.9);k.box(0xc6905e,0,1.45,.07,1.15,.72,.09);k.box(dark,0,1.84,.07,1.27,.1,.13)
   for(let i=0;i<4;i++)k.pole(0x8f6040,-.02,1.24+i*.06,.13,.028,.7-.05*(i%2),{rz:Math.PI/2},.1)
   k.pole(dark,-.12,1.52,.13,.016,.46);k.box(0xfff1cf,.05,1.55,.13,.3,.28,.03);k.ball(0xe8574a,.05,1.55,.145,.07,.07,.02)
   for(let i=0;i<5;i++){const a=i*1.257;k.ball(i%2?leaf:moss,.15*Math.cos(a),.04,.15*Math.sin(a),.2,.09,.1,{ry:-a})}
  })
 }
 return k.bake('raft-landings')
}
/** Two soft arms of foam behind the raft, lying on the water. */
export function raftWake(){
 const xyz:number[]=[],shine:number[]=[],index:number[]=[],rows=14
 for(const s of [-1,1])for(let i=0;i<=rows;i++){
  const u=i/rows,z=-1.9+8.6*u,x=s*(1.95+1.7*u),wide=.16+.5*u
  for(const e of [-1,0,1]){xyz.push(x+e*wide*(e*s>0?.45:.9),0,z);shine.push(e?0:.7*Math.sin(Math.PI*Math.min(1,u*1.5+.08))**.6*(1-u)**1.2)}
  if(i)for(const b of [xyz.length/3-6,xyz.length/3-5])index.push(b,b+1,b+3,b+1,b+4,b+3)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(shine.flatMap(a=>[.95,1,.98,a]),4));g.setIndex(index)
 const wake=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}))
 wake.name='raft-wake';wake.position.y=tideLine+.05;return wake
}
export const metres=(parent:T.Object3D)=>{const g=new T.Group();g.scale.set(1/span,1/rise,1/span);parent.add(g);return g}
