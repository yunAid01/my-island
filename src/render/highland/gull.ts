import * as T from 'three'
import {animalFigure} from '../people/animal-crew.ts'
import {group} from '../pets/toys.ts'
import {tower} from '../../world/homestead/lighthouse.ts'
import {beakLetter,flap,flightWings} from './gull-rig.ts'

// The lighthouse postman: curved approach, slow flare onto the rail,
// envelope hand-off, then outward take-off from wherever the bird really is.
const arrive=4.2,depart=3.8
const smooth=(x:number,a:number,b:number)=>T.MathUtils.smoothstep(x,a,b)
const outward=(p:T.Vector3)=>new T.Vector3(p.x-tower.x,0,p.z-tower.z).normalize()
const sideways=(v:T.Vector3)=>new T.Vector3(v.z,0,-v.x)
const raised=(p:T.Vector3,d:T.Vector3,dist:number,lift:number,side=0)=>p.clone().addScaledVector(d,dist).addScaledVector(sideways(d),side).add(new T.Vector3(0,lift,0))
export function postGull(root:T.Object3D){
 const at=group(root);at.visible=false;at.name='post-gull'
 let bird:ReturnType<typeof animalFigure>|undefined,note:T.Group|undefined
 let wings:ReturnType<typeof flightWings>=[],path:T.CubicBezierCurve3|undefined
 const to=new T.Vector3(),heading=new T.Vector3()
 let since=0,phase=0,landYaw=0,given=-1,state:'away'|'coming'|'waiting'|'leaving'='away'
 function make(){
  bird=animalFigure(at,'gull',0x3f7ea3);bird.model.scale.setScalar(.62)
  wings=flightWings(bird.model);note=beakLetter(bird.head)
 }
 function turn(target:number,dt:number){
  const delta=Math.atan2(Math.sin(target-at.rotation.y),Math.cos(target-at.rotation.y))
  at.rotation.y+=delta*(1-Math.exp(-8*dt))
 }
 return {
  call(x:number,y:number,z:number,yaw:number){
   if(!bird)make()
   const s=Math.sin(yaw),c=Math.cos(yaw)
   // The rail is a radius 3.8 tube centred at floor+1.02, radius .07.
   to.set(x+s*1.36-c*.98,y+1.09,z+c*1.36+s*.98)
   const out=outward(to)
   to.x=tower.x+out.x*3.8;to.z=tower.z+out.z*3.8
   landYaw=Math.atan2(x-to.x,z-to.z)
   const returning=at.visible,from=returning?at.position.clone():raised(to,out,44,14,11)
   const bend=returning?raised(from,out,1.8,2.4):raised(to,out,25,9,5)
   path=new T.CubicBezierCurve3(from,bend,raised(to,out,1.2,.65),to.clone())
   at.position.copy(from)
   if(!returning){path.getTangent(0,heading);at.rotation.set(.13,Math.atan2(heading.x,heading.z),0)}
   since=0;given=-1;state='coming';at.visible=note!.visible=true
  },
  waiting:()=>state==='waiting',
  give(){if(state==='waiting'&&note?.visible){note.visible=false;given=0}},
  leave(){
   if(state==='away'||state==='leaving')return
   const from=at.position.clone(),out=outward(from)
   path=new T.CubicBezierCurve3(from,raised(from,out,1.5,2.4),raised(from,out,20,9,3),raised(from,out,45,15,10))
   since=0;state='leaving'
  },
  tick(t:number,dt:number){
   if(state==='away'||!bird)return
   since+=Math.max(0,dt)
   const air=state!=='waiting'
   let progress=0,spread=0,flare=0,pitch=0
   if(air&&path){
    const coming=state==='coming'
    progress=Math.min(1,since/(coming?arrive:depart))
    const u=coming?1-(1-progress)**1.8:progress**1.35
    path.getPoint(u,at.position);path.getTangent(u,heading)
    const target=Math.atan2(heading.x,heading.z)
    if(coming){const settle=smooth(progress,.76,1),angle=Math.atan2(Math.sin(landYaw-target),Math.cos(landYaw-target));turn(target+angle*settle,dt)}
    else turn(target,dt)
    spread=coming?1-smooth(progress,.90,1):smooth(progress,0,.12)
    flare=coming?smooth(progress,.62,.91):1-smooth(progress,.13,.5)
    pitch=coming?.16-.32*flare:-.20+.10*smooth(progress,.1,.65)
    if(progress===1){
     if(!coming){state='away';at.visible=false;return}
     state='waiting';at.position.copy(to)
    }
   }
   const flying=state!=='waiting'
   if(!flying){turn(landYaw,dt);pitch=0;spread=0}
   const ease=1-Math.exp(-9*dt)
   at.rotation.x+=(pitch-at.rotation.x)*ease
   const bank=flying?Math.sin(t*1.7)*.10*spread:0
   at.rotation.z+=(bank-at.rotation.z)*ease
   phase+=dt*(6.2+9.2*flare)
   flap(wings,flying,spread,Math.sin(phase)*(.19+.65*flare)*spread,phase)
   bird.arms.forEach(a=>a.visible=!flying)
   if(given>=0)given+=dt
   const bow=given<0?0:.22*Math.sin(Math.PI*Math.min(1,given/.7))
   bird.head.rotation.z=flying?0:.09*Math.sin(t*1.9)
   bird.head.rotation.x=flying?-.035:.035*Math.sin(t*3.1)+bow
   bird.eyes.scale.y=t%4.3<.13?.1:1
  }
 }
}
