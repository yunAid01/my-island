import * as T from 'three'
import {animalFigure} from '../animal-crew.ts'
import {joiner} from '../house-kit.ts'
import {group} from '../toys.ts'

// The postman of the lighthouse: glides in from the horizon with a letter in
// its beak, waits on the rail, and leaves over the water again.
const glide=3.4
export function postGull(root:T.Object3D){
 const at=group(root);at.visible=false;at.name='post-gull'
 let bird:ReturnType<typeof animalFigure>|undefined,note:T.Group|undefined
 const wings:T.Group[]=[],from=new T.Vector3(),to=new T.Vector3(),way=new T.Vector3()
 let since=0,state:'away'|'coming'|'waiting'|'leaving'='away'
 function make(){
  bird=animalFigure(at,'gull',0x3f7ea3);bird.model.scale.setScalar(.62)
  for(const s of [-1,1]){
   const wing=group(at,s*.16,.58,-.04),k=joiner(971)
   for(let i=0;i<7;i++)k.ball(i>4?0x55606c:i%2?0xf4f7f8:0xdfe8ec,s*(.14+i*.15),.02-.012*i*i*.4,-.03-.02*i,.16,.035,.23-.022*i,{ry:s*(.1+i*.05)})
   wing.add(k.bake('gull-wing'));wings.push(wing)
  }
  note=group(at,0,.72,.4);const k=joiner(973)
  k.box(0xfff4d8,0,-.08,0,.36,.25,.025);for(const s of [-1,1])k.box(0xe3c9a0,s*.085,-.045,.016,.2,.012,.008,{rz:s*-.6});k.ball(0xe8605a,0,-.09,.02,.035,.035,.012)
  note.add(k.bake('gull-letter'))
 }
 return {
  call(x:number,y:number,z:number,yaw:number){
   if(!bird)make()
   const s=Math.sin(yaw),c=Math.cos(yaw);to.set(x+s*1.36-c*.98,y+1.06,z+c*1.36+s*.98);from.set(x+s*46+c*17,y+15,z+c*46-s*17)
   at.rotation.y=yaw+Math.PI;since=0;state='coming';at.visible=note!.visible=true
  },
  waiting:()=>state==='waiting',
  give(){if(note)note.visible=false},
  leave(){if(state!=='away'&&state!=='leaving'){since=0;state='leaving'}},
  tick(t:number,dt:number){
   if(state==='away'||!bird)return
   since+=dt
   if(state==='coming'&&since>=glide)state='waiting'
   if(state==='leaving'&&since>=glide){state='away';at.visible=false;return}
   const fly=state==='coming'?1-since/glide:state==='leaving'?since/glide:0
   // Slows down in the air just before it lands.
   way.copy(to).lerp(from,fly*fly);way.y+=.7*Math.sin(fly*Math.PI);at.position.copy(way)
   at.rotation.x=state==='leaving'?-.18*fly:.34*Math.min(1,fly*3)
   at.rotation.z=.16*Math.sin(t*1.7)*fly
   const air=state!=='waiting',beat=fly<.45?Math.sin(t*15)*.62:Math.sin(t*3)*.16
   wings.forEach((w,i)=>{w.visible=air;w.rotation.z=(i?1:-1)*(.12+beat)})
   bird.arms.forEach(a=>a.visible=!air)
   bird.head.rotation.z=air?0:.13*Math.sin(t*1.9);bird.head.rotation.x=air?0:.06*Math.sin(t*3.1);bird.eyes.scale.y=t%4.3<.13?.1:1
  }
 }
}
