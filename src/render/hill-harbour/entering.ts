import * as T from 'three'
import {station,stationDoor} from '../../world/city/city.ts'
import {walkingGround} from '../../world/travel/journey.ts'
import {doorAt,entry,strideAt} from '../../world/homestead/harbour-doors.ts'
import {smooth} from '../../world/smooth.ts'
import {doorway} from '../grand-station/doors.ts'
import {curtain} from '../draw/curtain.ts'
import type {trainRide} from '../island-wide/ride.ts'
import type {friend} from '../people/friends.ts'

type Trip=Parameters<ReturnType<typeof trainRide>['carry']>[0]
const {lerp}=T.MathUtils,{wait,cover,end}=entry,outside=4.1,inside=.9
// A point in the terminal's own frame, where +v is out of the front doors.
const spot=(v:number)=>{const a=station.yaw??0;return {x:station.x+v*Math.sin(a),z:station.z+v*Math.cos(a)}}
// Going into 언덕항구 on foot: the doors swing open, one walks into the light,
// and the hall appears. Like a ride it holds the walker still meanwhile.
export function harbourEntrance(){
 let age=-1,clock=0,open=0,arrive:(()=>void)|undefined,covered=false
 const from=new T.Vector3(),eye=new T.Vector3(),aim=new T.Vector3(),turn=new T.Quaternion()
 return {
  riding:()=>age>=0,open:()=>open,
  begin(then:()=>void){if(age<0){age=0;clock=NaN;covered=false;arrive=then}},
  carry({players,active,t}:Pick<Trip,'players'|'active'|'t'>){
   const dt=Number.isNaN(clock)?0:Math.min(.05,Math.max(0,t-clock)),first=Number.isNaN(clock);clock=t
   if(age<0){open=Math.max(0,open-dt*1.5);return}
   const actor=players[active]! as ReturnType<typeof friend>,p=actor.root.position
   if(first)from.copy(p)
   age+=dt;open=Math.max(open,doorAt(age))
   const yaw=(station.yaw??0)+Math.PI,start=spot(outside),line=smooth(0,wait+.1,age),u=strideAt(age),v=lerp(outside,inside,u),q=spot(v)
   const step=doorway.sill*smooth(3.05,2.35,v),walking=line<1||u>0&&u<1
   p.set(lerp(from.x,start.x,line)+q.x-start.x,from.y+step,lerp(from.z,start.z,line)+q.z-start.z)
   actor.root.rotation.y=yaw;if(walking)actor.animate(t,1,false,age*2.6)
   if(age>cover&&!covered){covered=true;curtain.close()}
   if(age<end)return
   // Whoever comes out again stands before the doors with their back to them.
   const y=walkingGround('home',0,stationDoor.x,stationDoor.z)
   p.set(stationDoor.x,y??from.y,stationDoor.z);actor.root.rotation.y=station.yaw??0;age=-1
   const go=arrive;arrive=undefined
   setTimeout(()=>{try{go?.()}finally{setTimeout(()=>curtain.open(),60)}})
  },
  // The lens comes round to the front so that nothing hides the open doors.
  frame(lens:T.Camera){
   if(age<0)return
   const k=smooth(0,.7,age),tall=lens instanceof T.PerspectiveCamera&&lens.aspect<1?1.45:1,a=station.yaw??0,far=12.6*tall
   aim.set(spot(2.4).x,from.y+1.9,spot(2.4).z)
   eye.set(station.x+far*Math.sin(a)+3.6*Math.cos(a),from.y+5*tall,station.z+far*Math.cos(a)+3.6*Math.abs(Math.sin(a)))
   lens.position.lerp(eye,k);turn.copy(lens.quaternion);lens.lookAt(aim);lens.quaternion.slerpQuaternions(turn,lens.quaternion.clone(),k)
  }
 }
}
