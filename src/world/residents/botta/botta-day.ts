import {visiting,hostIds} from '../roam/cast.ts'
import {bottaCenter,bottaHomes,marketWalk} from './botta-village.ts'
export type BottaAct='stall'|'walk'|'chase'|'bonk'|'laugh'|'surprised'|'chat'|'listen'|
 'film'|'pose'|'selfie'|'cheers'|'squat'|'dance'|'taste'|'nap'|'game'|'call'|'stretch'|'lab'
// Between customers each one has habits of their own.
const alone:readonly (readonly BottaAct[])[]=[
 ['squat','stall','taste','call','stall','film','stretch'],
 ['nap','stall','stretch','taste','stall','film','dance'],
 ['game','stall','taste','game','stall','stretch','call'],
 ['lab','stall','selfie','dance','stretch','lab','film']
]
// Ten-second scenes for two by the road: [name, left host, right host].
type Duet=readonly [scene:string,left:BottaAct,right:BottaAct]
const duets:readonly (readonly Duet[])[]=[[
 ['film','film','pose'],['cheers','cheers','cheers'],['nap','film','nap'],['nap','laugh','surprised'],['squat','squat','squat'],
 ['','chat','listen'],['film','pose','film'],['dance','dance','dance'],['squat','squat','stretch'],['','call','listen'],['cheers','taste','taste']
],[
 ['game','game','listen'],['film','pose','film'],['taste','taste','laugh'],['taste','surprised','laugh'],['dance','dance','dance'],
 ['nap','nap','film'],['','listen','call'],['cheers','cheers','cheers'],['game','game','lab'],['film','selfie','selfie'],['','chat','listen']
]]
const quads=[['photo','selfie'],['cheers','cheers'],['dance','dance']] as const
const ring=[{x:-2.1,z:3.1},{x:-.75,z:2.3},{x:.75,z:2.3},{x:2.1,z:3.1}] as const
const mod=(n:number,m:number)=>((n%m)+m)%m
// Which evening it is for a pair: everyone together, the old hammer joke, or
// three little scenes of their own. The two pairs are never on the same page.
// A pair that is out on the island leaves the other two to themselves.
const out=(pair:number,cycle:number)=>!!visiting(hostIds[pair*2]!,cycle*100)
const allFour=(cycle:number)=>mod(cycle,4)===3&&!out(0,cycle)&&!out(1,cycle)
function plan(pair:number,cycle:number){
 if(allFour(cycle))return 'quad'
 const day=mod(cycle+pair*2,12)
 return day<3?'classic':'duet'
}
const duetAt=(pair:number,cycle:number,t:number)=>duets[pair]![mod(cycle*3+Math.min(2,Math.floor((t-52)/10)),11)]!
const quadAt=(cycle:number)=>quads[mod(Math.floor(cycle/4),3)]!
export function bottaLife(index:number,seconds:number){
 const h=bottaHomes[index]!,t=mod(seconds,100),cycle=Math.floor(seconds/100),pair=index>>1
 const make=(x:number,z:number,yaw:number,moving:boolean,kind:BottaAct)=>({x,z,yaw,moving,kind})
 if(t<40||t>=94){
  const at=marketWalk(index,t<40?t:40),habits=alone[index]!
  return {...at,kind:at.moving||t>=94?'stall' as const:habits[mod(cycle*3+Math.floor(t/8)+index,habits.length)]!}
 }
 const side=index%2?-1:1,mid=bottaHomes[index-index%2]!.x+2.25
 const start={x:h.x,z:h.counter},corner={x:h.x+side*1.98,z:h.counter},
 gate={x:corner.x,z:h.counter+3.35}
 const q={x:mid-side*1.36,z:h.counter+3.35}
 // One steady walking pace, so the pair files through the gap one by one.
 const path=[start,corner,gate,q],legs=[1.98,3.35,Math.abs(gate.x-q.x)],length=legs[0]!+legs[1]!+legs[2]!
 const transit=(walked:number,back:boolean)=>{
  const d=Math.max(0,Math.min(length,back?length-walked:walked))
  let leg=0,rest=d
  while(leg<2&&rest>legs[leg]!)rest-=legs[leg++]!
  const a=path[leg]!,b=path[leg+1]!,f=Math.min(1,rest/legs[leg]!),moving=d>0&&d<length
  return make(a.x+(b.x-a.x)*f,a.z+(b.z-a.z)*f,moving?Math.atan2(b.x-a.x,b.z-a.z)+(back?Math.PI:0):d?side*Math.PI/2:0,moving,moving?'walk':d?'listen':'stall')
 }
 if(t<52)return transit((t-(index%2?43:40))*.9,false)
 if(t>=82)return transit((t-(index%2?82:84))*.9,true)
 const inward=side*Math.PI/2,mode=plan(pair,cycle)
 if(mode==='quad'){
  // All four meet in a half circle on the open lane, facing the visitor.
  const end={x:bottaCenter.x+ring[index]!.x,z:h.counter+ring[index]!.z}
  const u=Math.min(1,(t-52)/5,(82-t)/5),f=Math.max(0,u*u*(3-2*u))
  const x=q.x+(end.x-q.x)*f,z=q.z+(end.z-q.z)*f
  if(u<1)return make(x,z,Math.atan2(end.x-q.x,end.z-q.z)+(t>60?Math.PI:0),true,'walk')
  const centre=Math.atan2(bottaCenter.x-x,h.counter+4.3-z)
  if(t<65)return make(x,z,centre,false,(Math.floor((t-57)/2)+4-index)%4?'listen':index===0?'call':'chat')
  if(t<73)return make(x,z,quadAt(cycle)[0]==='cheers'?centre:centre*.35,false,quadAt(cycle)[1])
  return make(x,z,centre,false,'laugh')
 }
 if(mode==='duet'){
  const [,left,right]=duetAt(pair,cycle,t),kind=index%2?right:left
  // A step closer, half turned to the road, so both faces and hands are seen.
  const near=Math.max(0,Math.min(1,(t-52)/1.2,(82-t)/1.2)),x=q.x+side*.54*near
  if(near<1)return make(x,q.z,inward+(t>60?Math.PI:0),true,'walk')
  return make(x,q.z,inward*(kind==='dance'||kind==='selfie'?.15:kind==='film'||kind==='pose'?.8:.55),false,
   left==='chat'&&(Math.floor(t/3)+index)%2?'chat':left==='chat'?'listen':kind)
 }
 const pattern=mod(cycle+pair*2,3),bonker=index%2===mod(cycle+pair*2,2)
 const chaseStart=pattern===2?62:52
 if(t<72&&(pattern===1||t<chaseStart))return make(q.x,q.z,inward*.7,false,(Math.floor(t/3)+index)%2?'chat':'listen')
 const a=(t-chaseStart)/(72-chaseStart)*2*Math.PI+Math.PI+(index%2)*Math.PI
 if(t<72){
  const x=mid+1.36*Math.cos(a),z=h.counter+3.35+.7*Math.sin(a)
  return make(x,z,Math.atan2(-1.36*Math.sin(a),.7*Math.cos(a)),true,'chase')
 }
 return make(q.x,q.z,inward*.8,false,t<77?(bonker?'bonk':'surprised'):'laugh')
}
// Friends standing together right now, for anyone who wants to listen in.
export function bottaMeetings(seconds:number){
 const t=mod(seconds,100),cycle=Math.floor(seconds/100)
 if(t<52||t>=82)return []
 if(allFour(cycle))return t<57||t>=77?[]:[{members:[0,1,2,3],x:bottaCenter.x,z:bottaHomes[0]!.counter+2.7,cycle,scene:quadAt(cycle)[0] as string}]
 return [0,1].flatMap(pair=>{
  if(out(pair,cycle)||bottaLife(pair*2,seconds).moving)return []
  const h=bottaHomes[pair*2]!
  return [{members:[pair*2,pair*2+1],x:h.x+2.25,z:h.counter+3.35,cycle,scene:plan(pair,cycle)==='duet'?duetAt(pair,cycle,t)[0]:''}]
 })
}
