import type * as T from 'three'
import type {Voice} from './travel-dialogue.ts'
import type {islandLife} from '../../world/quests/island-life.ts'
import {stride} from '../../world/land/footpath.ts'
export type Walker={x:number,z:number,path:{x:number,z:number}[],off:boolean,patience:number}
export function travelWalk(walkers:Walker[],daily:Pick<ReturnType<typeof islandLife>,'life'|'back'>,t:number,last:number,dt:number,night:boolean,voice:Voice|undefined,player?:T.Vector3){
 return function live(i:number){
   const w=walkers[i]!,want=daily.life(i,t,night),fresh=last<0||dt<0||dt>.6
   if(fresh){Object.assign(w,{x:want.x,z:want.z,path:[],off:false,patience:0});return want}
   const talking=voice?.members.includes(i),distance=player?Math.hypot(w.x-player.x,w.z-player.z):99
   // Step aside for a greeting on the road, but not for ever.
   if(distance<2.3&&want.kind==='walk')w.patience+=dt
   else if(distance>4)w.patience=0
   if(talking||distance<2.3&&w.patience>0&&w.patience<9){w.off=true;w.path=[];return {...want,x:w.x,z:w.z,speed:0,kind:talking?want.kind:'wave' as const}}
   if(!w.off){w.x=want.x;w.z=want.z;return want}
   const d=Math.hypot(want.x-w.x,want.z-w.z)
   if(d<.12||d>40){w.off=false;w.x=want.x;w.z=want.z;return want}
   if(!w.path.length){w.path=daily.back(w,want);if(!w.path.length)w.path=[{x:want.x,z:want.z}]}
   const q=stride(w,w.path,Math.min(.1,dt)*3.1),yaw=Math.atan2(q.x-w.x,q.z-w.z)
   w.x=q.x;w.z=q.z
   return {...want,x:q.x,z:q.z,yaw,kind:'walk' as const,speed:1}
  }
}
