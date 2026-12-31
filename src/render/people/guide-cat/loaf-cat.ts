import * as T from 'three'
import {textured} from '../../parts/material-grain.ts'
import {sculpture} from '../../residents/visual/neighbor-model.ts'
import {guides} from '../../../world/quests/island-guide.ts'
import {routine} from '../../../world/harbor/guide-cat/routine.ts'
import type {Region} from '../../../world/land/terrain.ts'
import {coat,furs,plainBelly} from './coat.ts'
import {lowest,skin} from './footing.ts'
import {tailShape} from './tail.ts'
import {toyBox} from './toys.ts'

const caps:Record<Region,number>={home:0x127977,lava:0xd8492f,ice:0x5b8fd9,sky:0x6fb7e0,amazon:0x4f9a52,deep:0x2f6f9a,desert:0xd99a3e,moon:0x6b5fae,squirrel:0xb5652e}
const size=.86,knee=.06
export function loafCat(id:Region){
 const fur=guides[id].fur,c=furs[fur]
 const root=new T.Group();root.name='guide-cat-'+id
 // One metre tall, so the guide reads next to a two metre visitor.
 const loaf=new T.Group();loaf.scale.setScalar(size);root.add(loaf)
 // The trunk leans over planted paws; its hinge slides from rump to chest.
 const trunk=new T.Group(),hung=new T.Group();trunk.rotation.order='YXZ';loaf.add(trunk);trunk.add(hung)
 const open=coat(fur,false),shut=coat(fur,true)
 // The loaf: front is +z. Rows are shifted down half a unit for the face UVs.
 const b=sculpture(open)
 b.rings(0xffffff,[[-.48,.3,.36],[-.42,.52,.6],[-.25,.64,.72,0,.02],[-.05,.66,.75,0,.04],[.15,.6,.69,0,.05],[.32,.48,.57,0,.06],[.43,.3,.37,0,.07],[.48,.05,.06,0,.07]],36,.85)
 const body=b.mesh(hung,'guide-cat-body')
 body.position.y=.5
 plainBelly(body)
 const paint=textured(new T.MeshStandardMaterial({vertexColors:true,roughness:.9}),'fur')
 const parts=sculpture(paint),hex=(s:string)=>new T.Color(s).getHex()
 const ears=new T.Group();ears.position.y=.5;hung.add(ears)
 for(const s of [-1,1]){
  parts.rings(hex(c.base),[[.36,.18,.13,s*.36,.24],[.55,.11,.08,s*.39,.26],[.71,.01,.01,s*.42,.27]],12)
  parts.rings(hex(c.ear),[[.4,.1,.04,s*.36,.33],[.58,.04,.02,s*.39,.32]],10)
 }
 parts.mesh(ears,'guide-cat-ears')
 const pad=hex(c.ear)
 // Stubby paws, each on its own pivot: diagonal pairs step together.
 const paws=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([x,z])=>{
  const pivot=new T.Group();pivot.position.set(x!*(z!>0?.3:.38),0,z!>0?.56:-.48);loaf.add(pivot)
  const paw=sculpture(paint)
  paw.rings(hex(z!>0||fur==='tuxedo'?c.belly:c.base),[[0,.1,.11,0,.03],[.05,.15,.17,0,.04],[.13,.14,.15,0,.02],[.24,.11,.11]],14)
  // Pink pads, seen when a paw is up.
  paw.bead(pad,0,-.001,.02,.052,.012,.045)
  for(const a of [-1,0,1])paw.bead(pad,a*.06,.004,.095-.018*Math.abs(a),.024,.014,.022)
  const sole=skin([paw.mesh(pivot,'guide-cat-paw')],3)
  return {pivot,sole,x:x!,z:z!,home:pivot.position.clone()}
 })
 // Tail rises from the back right and curls forward at the tip.
 const tail=new T.Group();tail.name='guide-cat-tail';tail.position.set(.16,.3,-.6);hung.add(tail)
 const plume=new T.Mesh(tailShape(hex(c.base),hex(fur==='tabby'||fur==='orange'?c.patch:c.base)),paint)
 plume.name='guide-cat-tail-fur';plume.castShadow=plume.receiveShadow=true;tail.add(plume)
 // The island guide cap sits between the ears.
 const cap=sculpture(paint),tone=caps[id]
 cap.rings(tone,[[.88,.24,.22,0,.12],[.94,.25,.23,0,.12],[1.02,.2,.19,0,.12],[1.07,.12,.12,0,.12]],18,.85)
 cap.rings(new T.Color(tone).multiplyScalar(.75).getHex(),[[.88,.2,.1,0,.36],[.9,.21,.12,0,.37]],14)
 cap.bead(0xffcf4a,0,.97,.34,.05,.05,.02)
 const hat=cap.mesh(hung,'guide-cat-cap')
 const hide=skin([body,hat],5),floor=lowest(hide,new T.Matrix4()),life=routine(id),toys=toyBox(loaf)
 const m=new T.Matrix4(),n=new T.Matrix4(),v=new T.Vector3()
 let phase=0,last=0,hello=0,met=-99,near=false
 // d is the distance walked this frame, so the paws never slide; turn is the angle.
 return {root,busy:life.busy,doing:life.name,animate(t:number,d:number,greet:boolean,turn=0,talking=false){
  const dt=Math.max(0,t-last);last=t
  if(greet&&!near)met=t
  near=greet
  const since=t-met,greeting=greet&&(since<2.8||talking&&since%7<2)
  const p=life.at(t,d<.0005&&Math.abs(turn)<.004&&!talking&&!(greet&&since<3.4),greet)
  hello+=((greeting?1:0)-hello)*(1-Math.exp(-dt*8))
  const pace=d+Math.min(.04,Math.abs(turn)*.35)
  phase+=pace*7+p.trot*dt*17
  const moving=Math.min(1,Math.max(pace*44,p.trot)),hop=Math.abs(Math.sin(phase))*moving
  const breath=Math.sin(t*1.9),nod=talking?.05*Math.sin(t*3.1)+.03*Math.sin(t*5.3):0
  loaf.position.set(0,0,p.ahead);loaf.rotation.set(0,p.spin,p.roll)
  trunk.position.set(0,knee,p.seat);hung.position.set(0,-knee,-p.seat)
  trunk.rotation.set(p.nose+nod,p.look,p.lean+.045*Math.sin(phase)*moving+(talking?.05*Math.sin(t*1.3):0))
  trunk.scale.set(1+p.squash*.55+.008*breath,1-p.squash+.016*breath-.02*hop,1+p.squash*.55+.012*hop)
  hung.position.y+=.05*hop
  // Leaning never pushes the belly through the planks.
  trunk.updateMatrix();hung.updateMatrix()
  const sunk=floor-lowest(hide,m.multiplyMatrices(trunk.matrix,hung.matrix))
  if(sunk>p.soft){trunk.position.y+=sunk-p.soft;trunk.updateMatrix()}
  m.multiplyMatrices(trunk.matrix,hung.matrix)
  ears.rotation.set(-.35*p.ear,0,.05*Math.max(0,Math.sin(t*1.7))**24+.08*p.ear)
  tail.rotation.set(.12*Math.sin(t*1.3)+p.tailX,.3*Math.sin(t*.9)*(1-p.shut)-.25*Math.sin(phase)*moving+p.tailY,.16*Math.sin(t*1.7)*(1-p.shut)+p.tailZ)
  for(const [i,q] of paws.entries()){
   const o=p.paws[i]!,step=phase+(q.x*q.z>0?0:Math.PI),wave=q.x>0&&q.z>0?hello*(1-moving)*(1-o.up):0
   q.pivot.position.set(q.home.x+o.x,q.home.y+o.y+.1*Math.max(0,Math.cos(step))*moving+wave*(.3+.07*Math.sin(t*7)),q.home.z+o.z+.13*Math.sin(step)*moving+.12*wave)
   q.pivot.rotation.set(o.rx-1.1*wave+(p.nose+nod)*o.up,p.look*o.up,o.rz)
   q.pivot.scale.y=1+o.len*(1-wave)
   if(o.up)q.pivot.position.lerp(v.copy(q.pivot.position).applyMatrix4(m),o.up)
  }
  // On its side the cat rests on whatever is lowest: cheek, flank or paw.
  if(Math.abs(p.roll)>.001){
   n.makeRotationZ(p.roll)
   let low=lowest(hide,m.premultiply(n))
   for(const q of paws){q.pivot.updateMatrix();low=Math.min(low,lowest(q.sole,m.multiplyMatrices(n,q.pivot.matrix)))}
   loaf.position.y=-low*size
  }
  loaf.position.y+=p.air
  toys(p.toy,t)
  body.material=p.shut>.5||Math.cos(t*1.713)>.985?shut:open
  return p.air
 }}
}
