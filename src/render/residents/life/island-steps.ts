import {stride} from '../../../world/footpath.ts'
import type {islandLife,Moment} from '../../../world/residents/life/island-life.ts'
import type {Voice} from '../dialogue/eavesdrop.ts'

// What a passer-by can tell from a few steps away.
export const doing:Record<Moment['kind'],(friend:string)=>string>={
 walk:()=>'어딘가로 걸어가는 중',wave:f=>f?f+' 기다리는 중':'안녕!',talk:f=>f+' 만나서 수다 떠는 중',hear:f=>f+' 이야기 듣는 중',
 fish:()=>'찌만 바라보는 중',nap:()=>'쿨쿨 낮잠 중',read:()=>'책에 푹 빠진 중',dance:()=>'혼자 춤추는 중',drill:()=>'하나, 둘! 운동 중',
 pick:()=>'뭔가 줍는 중',swing:()=>'살금살금 나비 쫓는 중',look:()=>'주변을 둘러보는 중',gaze:()=>'밤하늘 구경 중',sit:()=>'앉아서 쉬는 중',stretch:()=>'쭉쭉 기지개 켜는 중'
}
type Spot={x:number,z:number}
export function steps(daily:ReturnType<typeof islandLife>,count:number){
 const walkers=Array.from({length:count},()=>({x:0,z:0,path:[] as Spot[],off:false,patience:0}))
 // Where the shared day puts a neighbour, unless somebody is keeping them.
 return (i:number,t:number,dt:number,first:boolean,night:boolean,player?:Spot,voice?:Voice)=>{
  const w=walkers[i]!,want=daily.life(i,t,night),fresh=first||dt<0||dt>.6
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
