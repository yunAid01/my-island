import * as T from 'three'
import {group,box,oval,batch} from '../pets/toys.ts'
import {bonkMotion,bonkRest,bonkRides,bonkSeconds,bonkTarget,type RideBonk} from '../../world/park/ride-bonk.ts'
import {enabled} from '../pets/toy-hammer.ts'
import type {friend} from '../people/friends.ts'
import type {parkPanel} from '../park/park-panel.ts'

type Actor=ReturnType<typeof friend>
export type Aboard={role:number,actor:Actor}
type Swing=RideBonk&{from:number,age:number}
const gold=0xffc633,berry=0xf14b57,cream=0xfff4ce,grip=.42,head=.2
const hip=new T.Vector3(0,.4,0),shoulder=new T.Vector3(.404,.789,0),steady=new T.Quaternion()

/** Padded head on a handle that slides out, so it reaches the next seat and folds up again. */
function mallet(scene:T.Object3D){
 const root=group(scene),pole=group(root),tip=group(root)
 root.name='ride-toy-hammer'
 oval(root,berry,0,-.02,0,.052);box(root,cream,0,.1,0,.075,.2,.075)
 box(pole,gold,0,.5,0,.048,1,.048)
 box(tip,berry,0,0,0,.25,.28,.3)
 for(const s of [-1,1])for(let i=0;i<3;i++)oval(tip,i===2?gold:berry,0,0,s*(.16+i*.05),.155,.155,.045)
 batch(tip)
 return {root,pole,tip}
}
function starRing(scene:T.Object3D){
 const ring=group(scene)
 ring.name='ride-dizzy-stars'
 const outline=new T.Shape(Array.from({length:10},(_,i)=>{const a=Math.PI*(.5+i/5),r=i%2?.035:.085;return new T.Vector2(Math.cos(a)*r,Math.sin(a)*r)}))
 const star=new T.ExtrudeGeometry(outline,{depth:.03,bevelEnabled:false})
 for(let i=0;i<5;i++){
  const a=i*Math.PI*.4,m=new T.Mesh(star,new T.MeshStandardMaterial({color:i%2?cream:gold,roughness:.6}))
  m.position.set(Math.sin(a)*.36,i%2?.04:0,Math.cos(a)*.36);m.rotation.y=a;ring.add(m)
 }
 return ring
}

export function rideBonk(ui:ReturnType<typeof parkPanel>){
 const button=document.createElement('button')
 button.className='bonk';button.hidden=true
 button.style.cssText='position:absolute;left:14px;bottom:var(--safe);background:#f14b57;font-size:16px'
 ui.hud.append(button)
 const touch=matchMedia('(pointer:coarse)').matches
 let mine:RideBonk|undefined,wanted=false,rest=0,ride=0,spin=0
 let swings:Swing[]=[]
 const heard=new Map<number,number>(),tools:ReturnType<typeof mallet>[]=[],rings:T.Group[]=[]
 const ask=()=>{if(!button.hidden)wanted=true}
 button.onclick=ask
 window.addEventListener('keydown',e=>{
  if(e.code==='KeyH'&&!e.repeat&&!button.hidden&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!document.querySelector('dialog[open]'))ask()
 },true)
 const a=new T.Vector3(),b=new T.Vector3(),along=new T.Vector3(),axis=new T.Vector3(),hand=new T.Vector3(),seatUp=new T.Vector3()
 const q=new T.Quaternion(),basis=new T.Matrix4(),side=new T.Vector3(),face=new T.Vector3()
 function clear(){
  swings=[];mine=undefined;wanted=false;heard.clear();button.hidden=true
  for(const t of tools)t.root.visible=false
  for(const r of rings)r.visible=false
 }
 function crown(actor:Actor,out:T.Vector3){return actor.root.localToWorld(out.set(0,1.98,.02))}
 function swing(s:Swing,i:number,people:readonly Aboard[],scene:T.Object3D,clock:number,eye:T.Vector3|undefined,look:T.Vector3,me:number){
  const from=people.find(p=>p.role===s.from)?.actor,to=people.find(p=>p.role===s.to)?.actor,m=bonkMotion(s.age)
  const tool=tools[i]??=mallet(scene),ring=rings[i]??=starRing(scene)
  if(tool.root.parent!==scene)scene.add(tool.root,ring)
  tool.root.visible=!!from&&!!to&&m.show>.02;ring.visible=!!to&&m.daze>.02
  if(!from||!to)return
  if(tool.root.visible){
   // Work outwards from the attacker's own shoulder: arm, handle, padded head.
   crown(to,b);from.root.localToWorld(a.copy(shoulder))
   from.root.getWorldQuaternion(q);seatUp.set(0,1,0).applyQuaternion(q)
   const size=from.root.getWorldScale(side).x
   along.copy(b).sub(a).normalize()
   axis.crossVectors(seatUp,along);if(axis.lengthSq()<1e-4)axis.set(1,0,0).applyQuaternion(q);axis.normalize()
   // Your own hammer starts a little ahead of your eyes, never across them.
   const own=!!eye&&s.from===me,back=((1-m.strike)*1.15+m.wind*.75)*(own?.62:1)
   if(own)a.addScaledVector(face.set(0,0,1).applyQuaternion(q),.34)
   hand.copy(along).applyAxisAngle(axis,-back*.55).multiplyScalar(.5*size).add(a)
   const far=Math.max(.45,b.distanceTo(hand)-head*.55)
   along.copy(b).sub(hand).normalize().applyAxisAngle(axis,-back)
   face.crossVectors(axis,along).normalize();side.crossVectors(along,face)
   tool.root.position.copy(hand);tool.root.quaternion.setFromRotationMatrix(basis.makeBasis(side,along,face))
   const long=T.MathUtils.lerp(grip,far,Math.max(m.strike,.25))*m.show
   tool.pole.scale.y=long;tool.tip.position.y=long;tool.root.scale.setScalar(1)
   from.root.worldToLocal(hand)
   from.ridePose(clock,steady,1,(s,h)=>{if(s>0)h.copy(hand).sub(hip)})
  }
  const top=to.root.getObjectByName('portrait-head')
  if(top){top.scale.set(1+.2*m.squash,1-.42*m.squash,1+.2*m.squash);top.rotation.z+=.12*m.squash}
  if(ring.visible){
   crown(to,ring.position);to.root.getWorldQuaternion(ring.quaternion);ring.rotateY(spin*7)
   ring.scale.setScalar(m.daze);ring.position.addScaledVector(b.set(0,1,0).applyQuaternion(to.root.getWorldQuaternion(q)),.24)
  }
  // Seen from inside your own head, a tap is a dip and a shake.
  if(eye&&s.to===me){eye.y-=.13*m.squash;look.y-=.13*m.squash+.35*m.squash}
 }
 function step(kind:string,going:boolean,id:number,people:readonly Aboard[],me:number,news:readonly {role:number,bonk?:RideBonk,calm?:true}[],
  scene:T.Object3D,clock:number,dt:number,first:boolean,eye:T.Vector3,look:T.Vector3){
  if(!going||id!==ride||people.length<2){if(ride)for(const p of people){const h=p.actor.root.getObjectByName('portrait-head');h?.scale.setScalar(1)}clear();ride=going?id:0;if(!going||people.length<2)return}
  spin+=dt;rest=Math.max(0,rest-dt)
  const self=people.find(p=>p.role===me),seat=(actor:Actor)=>actor.root.getWorldPosition(new T.Vector3())
  let target:number|undefined
  if(self&&enabled(me)&&bonkRides.has(kind)){
   const others=people.filter(p=>p.role!==me&&!news.some(n=>n.role===p.role&&n.calm)).map(p=>({role:p.role,...pick(seat(p.actor))}))
   target=bonkTarget(pick(seat(self.actor)),others,first?look.clone().sub(eye).normalize():undefined)
  }
  button.hidden=target===undefined
  button.disabled=rest>0
  const label=(touch?'':'H · ')+'뿅망치';if(button.textContent!==label)button.textContent=label
  if(wanted&&target!==undefined&&rest<=0){
   mine={to:target,at:Math.round(clock*1000)};rest=bonkRest;swings.push({...mine,from:me,age:0})
  }
  wanted=false
  // Each client plays a friend's swing from its start when the news arrives.
  if(enabled(me))for(const n of news)if(n.bonk&&heard.get(n.role)!==n.bonk.at){
   const fresh=heard.has(n.role)||clock-n.bonk.at/1000<4;heard.set(n.role,n.bonk.at)
   if(fresh)swings.push({...n.bonk,from:n.role,age:0})
  }
  for(const s of swings)s.age+=dt
  const done=swings.length;swings=swings.filter(s=>s.age<bonkSeconds)
  if(done!==swings.length)for(const p of people)p.actor.root.getObjectByName('portrait-head')?.scale.setScalar(1)
  for(let i=swings.length;i<tools.length;i++){tools[i]!.root.visible=false;rings[i]!.visible=false}
  swings.forEach((s,i)=>swing(s,i,people,scene,clock,first?eye:undefined,look,me))
 }
 return {step,packet:(me:number)=>enabled(me)?mine&&{bonk:mine}:{calm:true as const}}
}
const pick=({x,y,z}:T.Vector3)=>({x,y,z})
