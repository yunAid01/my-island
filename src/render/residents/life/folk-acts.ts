import type * as T from 'three'
// What an islander is busy with. The walk and the greeting stay in the rig;
// this only adds the gesture on top, so every body shape can share it.
export type Act='talk'|'hear'|'laugh'|'sit'|'nap'|'gaze'|'look'|'stretch'|'dance'|'fish'|'swing'|'read'|'drill'|'pick'|'brace'
type Bones={body:T.Object3D,head:T.Object3D,right:T.Object3D,left:T.Object3D,carrying?:boolean}
export function folkAct(seed:number){
 let shown:Act|undefined,gain=0,last=-1
 return (act:Act|undefined,t:number,{body,head,right,left,carrying}:Bones)=>{
  const dt=last<0?1:Math.max(0,t-last);last=t
  // Let one gesture settle before the next begins: no arm ever snaps.
  const same=act===shown
  gain+=((same&&act?1:0)-gain)*(1-Math.exp(-dt*7))
  if(!same&&gain<.06)shown=act
  if(!shown||gain<.001)return
  const g=gain,k=t+seed,s=Math.sin
  const arm=(o:T.Object3D,x:number,z:number)=>{o.rotation.x+=(x-o.rotation.x)*g;o.rotation.z+=(z-o.rotation.z)*g}
  switch(shown){
   case 'talk':
    if(!carrying)arm(right,-.75-.3*s(k*4.3),-.25-.2*s(k*2.9))
    arm(left,-.35-.25*s(k*3.7+1),.2);head.rotation.x+=g*.06*s(k*6.2);body.rotation.z+=g*.03*s(k*3.1);break
   case 'hear':head.rotation.x+=g*.1*Math.max(0,s(k*2.6));head.rotation.z+=g*.07*s(k*.8);break
   case 'laugh':body.position.y+=g*.05*Math.abs(s(k*9));head.rotation.x-=g*.12;break
   case 'sit':head.rotation.y+=g*.22*s(k*.6);head.rotation.x-=g*.05;break
   case 'nap':head.rotation.x+=g*(.3+.05*s(k*1.3));head.rotation.z+=g*.16;break
   case 'gaze':head.rotation.x-=g*(.3+.04*s(k*.7));head.rotation.y+=g*.2*s(k*.4);break
   case 'look':if(!carrying)arm(right,-2.1,-.5);head.rotation.y+=g*.5*s(k*1.1);head.rotation.x+=g*.08*s(k*.9);break
   case 'stretch':if(!carrying)arm(right,0,-2.1-.2*s(k*2));arm(left,0,2.1+.2*s(k*2));body.rotation.z+=g*.16*s(k*2);head.rotation.x-=g*.12;break
   case 'dance':
    body.position.y+=g*.07*Math.abs(s(k*5));body.rotation.y+=g*.4*s(k*2.5);body.rotation.z+=g*.09*s(k*5)
    if(!carrying)arm(right,-.4,-1.2-.6*s(k*5));arm(left,-.4,1.2-.6*s(k*5));break
   case 'fish':{
    const bite=Math.max(0,s(k*.7))**12
    arm(right,-1.15-.4*bite,.1);arm(left,-1.05-.4*bite,-.15);body.rotation.x-=g*.12*bite;head.rotation.x+=g*.14;break
   }
   // A slow wind-up, one quick sweep, and a peek into the net.
   case 'swing':{
    const u=(k*.32)%1,sweep=u<.35?-u/.35:u<.47?-1+2*(u-.35)/.12:1-(u-.47)/.53
    arm(right,-1.1+.9*sweep,-.35-.4*sweep);body.rotation.y+=g*.4*sweep;head.rotation.x+=g*.12*(u>.5?1:0);break
   }
   case 'read':head.rotation.x+=g*(.22+.03*s(k*.9));head.rotation.y+=g*.12*s(k*.7);break
   case 'drill':{const dip=.5-.5*Math.cos(k*2.7);body.position.y-=g*.11*dip;arm(left,-1.35*dip,.1);if(!carrying)arm(right,-1.35*dip,-.1);break}
   case 'pick':body.rotation.x+=g*(.3+.06*s(k*1.7));head.rotation.x+=g*.18;arm(left,-.9-.25*s(k*3.2),.05);if(!carrying)arm(right,-.9+.25*s(k*3.2),-.05);break
   case 'brace':body.rotation.x+=g*.16;head.rotation.x+=g*.2;arm(left,-1.5,-.25);if(!carrying)arm(right,-1.5,.25);break
  }
 }
}
