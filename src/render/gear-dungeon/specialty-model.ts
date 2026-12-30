import {detailedRod,detailedInsectNet,detailedPick} from './detailed-tools.ts'
import {squareScoop} from './square-scoop.ts'
import * as T from 'three'
import {batch,box,group,shape} from '../pets/toys.ts'
import {gearModel} from './gear-model.ts'
import {icon,jewel} from './motifs.ts'
import {islandGear} from '../../world/gear-dungeon/gear.ts'
import {specialty,type Specialty} from '../../world/gear-dungeon/specialty-craft.ts'
const cylinder=new T.CylinderGeometry(.5,.5,1,12),torus=new T.TorusGeometry(.5,.035,6,28)
const cream=0xffedcc,wood=0xad845e
const lathe=(rows:readonly (readonly [number,number])[])=>new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),16)
const profiles={
 lava:[[0,0],[.14,.02],[.34,.22],[.27,.58],[.13,.76],[0,.85]],
 sky:[[0,0],[.19,.12],[.29,.30],[.29,.45],[.15,.62],[0,.75]],
 ice:[[0,0],[.24,.07],[.30,.3],[.18,.64],[.06,.83],[0,.85]],
 amazon:[[0,0],[.18,.1],[.31,.35],[.20,.69],[.04,.83],[0,.85]],
 deep:[[0,0],[.18,.09],[.34,.30],[.34,.52],[.17,.73],[0,.81]],
 desert:[[0,0],[.27,.06],[.32,.19],[.23,.52],[.10,.78],[0,.8]],
 squirrel:[[0,0],[.16,.06],[.30,.28],[.31,.5],[.31,.62],[.04,.78],[0,.79]],
 moon:[[0,0],[.23,.12],[.32,.42],[.22,.65],[.1,.78],[0,.81]]
} as const
const floats=Object.fromEntries(Object.entries(profiles).map(([id,rows])=>[id,lathe(rows)])) as Record<Specialty['island'],T.LatheGeometry>
function panel(points:readonly [number,number][],depth=.23){
 const s=new T.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath()
 return new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:.055,bevelThickness:.045,bevelSegments:2,steps:1})
}
// Closed fabrics, not separate ellipsoids; coat torso and sleeves share a continuous shell.
const jacket=panel([[-.34,0],[-.37,.78],[-.57,.55],[-.88,.69],[-.68,1.36],[-.36,1.51],[-.2,1.40],[.2,1.40],[.36,1.51],[.68,1.36],[.88,.69],[.57,.55],[.37,.78],[.34,0]])
const hood=panel([[-.31,0],[-.4,.31],[-.22,.62],[.22,.62],[.4,.31],[.31,0]],.13)
function line(g:T.Group,c:number,a:T.Vector3,b:T.Vector3,r=.022){
 const v=b.clone().sub(a),p=a.clone().lerp(b,.5)
 const x=shape(g,cylinder,c,p.x,p.y,p.z,r*2,v.length(),r*2)
 x.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return x
}
function floatRadius(rows:readonly (readonly [number,number])[],y:number){
 for(let i=1;i<rows.length;i++){const a=rows[i-1]!,b=rows[i]!;if(y>=a[1]&&y<=b[1])return a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1])}
 return 0
}
function floatStripe(g:T.Group,c:Specialty,k:number,y:number,h:number,color:number){
 const rows=profiles[c.island],points=[y-h/2,y,y+h/2].map(n=>new T.Vector2((floatRadius(rows,n)+.008)*k,n*k+.05))
 shape(g,new T.LatheGeometry(points,24),color,0,0,0)
}
function floatProp(g:T.Group,c:Specialty){
 const {base,accent,glow}=islandGear[c.island],k=.85+c.tier*.025
 const body=shape(g,floats[c.island],accent,0,.05,0,k,k,k)
 // A rim on the body and broad pedestal are physically joined, no detached glitter.
 shape(g,cylinder,base,0,.04,0,.30,.08,.30)
 floatStripe(g,c,k,.40,.085,cream)
 shape(g,cylinder,glow,0,.82*k+.07,0,.12,.22,.12)
 shape(g,cylinder,base,0,.94*k+.10,0,.15,.06,.15)
 if(c.tier>=4){const z=floatRadius(profiles[c.island],.45)*k;box(g,base,0,.45*k+.05,z,.20,.21,.06);icon(g,c.island,0,.45*k+.05,z+.03,.098)}
 if(c.tier>=7)floatStripe(g,c,k,.56,.045,glow)
 if(c.tier===10)floatStripe(g,c,k,.18,.036,base)
 body.name='float buoy'
}
export const scoopGripPoints=[[-.28,.42,0],[.28,.42,0]] as const
function netProp(g:T.Group,c:Specialty){
 const {base,accent,glow}=islandGear[c.island],scoop=c.kind==='scoop-net',r=(scoop?.67:.48)+c.tier*.018,shaft=scoop?1.08:1.74,center=shaft+r
 shape(g,cylinder,wood,0,shaft/2,0,.15,shaft+.02,.15)
 for(let i=0;i<3+Math.floor(c.tier/3);i++)shape(g,cylinder,base,0,.12+i*.10,0,.19,.06,.19)
 shape(g,torus,accent,0,center,0,r*2,r*2,r*1.2)
 if(scoop){
  box(g,wood,0,.42,0,.76,.13,.13)
  for(const [x,y,z] of scoopGripPoints)shape(g,cylinder,base,x,y,z,.19,.23,.19).rotation.z=Math.PI/2
 }
 const bowl=new T.Vector3(0,center,scoop?-.57:-.45)
 const edge=(a:number)=>new T.Vector3(Math.cos(a)*r,center+Math.sin(a)*r,0)
 // Interlinked cord courses meet hoop and bottom ring; actual net holes remain open.
 for(let i=0;i<12;i++){const a=i*Math.PI/6,b=edge(a),mid=b.clone().lerp(bowl,.55);line(g,cream,b,mid,.016);line(g,cream,mid,bowl,.016)}
 for(const t of [.32,.64])for(let i=0;i<12;i++){const a=edge(i*Math.PI/6).lerp(bowl,t),b=edge((i+1)*Math.PI/6).lerp(bowl,t);line(g,cream,a,b,.013)}
 shape(g,cylinder,glow,0,shaft,0,.22,.18,.22)
 if(c.tier>=4)icon(g,c.island,0,shaft-.16,.13,.18)
}
function clothesProp(g:T.Group,c:Specialty){
 const {base,accent,glow}=islandGear[c.island]
 // Mannequin stand connects the garment at the hem; no floating pieces.
 shape(g,cylinder,wood,0,.065,0,.68,.13,.5)
 shape(g,cylinder,wood,0,.48,0,.12,.82,.12)
 const y=.78
 shape(g,jacket,accent,0,y,-.14,1,1,1)
 box(g,base,0,y+.08,0,.71,.16,.34)
 box(g,base,0,y+.75,.145,.07,1.26,.05)
 for(const s of [-1,1]){
  box(g,base,s*.72,y+.68,0,.31,.14,.35).rotation.z=s*.35
  box(g,cream,s*.22,y+.35,.15,.23,.25,.045).rotation.z=s*-.12
 }
 if(c.island==='ice'||c.island==='amazon'||c.island==='sky'||c.island==='moon')shape(g,hood,base,0,y+1.26,-.14,.8,.68,1)
 else{
  box(g,base,0,y+1.40,0,.47,.17,.38)
  box(g,cream,0,y+1.29,.16,.40,.12,.05)
 }
 // Island patch and tier trim are sewn onto garment faces.
 icon(g,c.island,.21,y+1.03,.15,.19)
 if(c.tier>=4)for(const s of [-1,1])box(g,glow,s*.42,y+1.05,.15,.11,.32,.045).rotation.z=-s*.38
 if(c.tier>=7){box(g,glow,0,y+.105,-.18,.64,.09,.06);box(g,cream,0,y+.90,-.18,.40,.15,.04)}
 if(c.tier===10)jewel(g,glow,0,y+1.35,.17,.10)
}
const pickHead=panel([[-.96,.10],[-.81,.45],[-.4,.61],[.4,.61],[.81,.45],[.96,.10],[.46,.30],[.15,.38],[-.15,.38],[-.46,.30]],.18)
function pickProp(g:T.Group,c:Specialty){
 const {base,accent,glow}=islandGear[c.island]
 shape(g,cylinder,wood,0,.96,0,.19,1.92,.19)
 for(let i=0;i<3+Math.floor(c.tier/3);i++)shape(g,cylinder,base,0,.12+i*.11,0,.23,.07,.23)
 shape(g,pickHead,accent,0,1.77,-.11,.88+c.tier*.022,1,1)
 box(g,base,0,2.02,0,.32,.42,.27)
 if(c.tier>=4)icon(g,c.island,0,2.08,.18,.16)
 if(c.tier>=7)box(g,glow,0,1.84,.15,.34,.09,.05)
}
export function specialtyModel(parent:T.Object3D,c:Specialty){
 const spec=specialty(c),g=group(parent);g.name=spec.id
 if(c.kind==='axe'||c.kind==='shovel'){
  gearModel(g,{...c,kind:c.kind})
  const b=new T.Box3().setFromObject(g);g.position.y-=b.min.y
  return g
 }
 if(c.kind==='rod')detailedRod(g,c)
 else if(c.kind==='float')floatProp(g,c)
 else if(c.kind==='scoop-net'){squareScoop(g,c,'spread');return g}
 else if(c.kind==='net')netProp(g,c)
 else if(c.kind==='insect-net')detailedInsectNet(g,c)
 else if(c.kind==='pickaxe')detailedPick(g,c)
 else clothesProp(g,c)
 batch(g,true)
 const b=new T.Box3().setFromObject(g);g.position.y-=b.min.y
 return g
}
