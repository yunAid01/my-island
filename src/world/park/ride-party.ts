import {isSeat} from '../homes/house-lots.ts'
import {validBumper,type BumperPacket} from './bumper.ts'
import {isRide,landmark,type Landmark,type RideKind} from './theme-park.ts'
import type {Pose} from '../talk/pair.ts'
import {bonkRides,validBonk,type RideBonk} from './ride-bonk.ts'
export type Attraction=RideKind|Landmark['kind']|'coaster'|'bumper'
export type RidePack={id:number,host:number,site:number,kind:Attraction,count:number,members:number[],start:number,bumper?:BumperPacket,bonk?:RideBonk,calm?:true}
const fields=new Set(['host','site','kind','count','members','start','id','bumper','bonk','calm'])
const stall=(v:number)=>Number.isInteger(v)&&v>=0&&v<4
export function validRide(v:unknown,sender:Pose):v is RidePack{
 if(!v||typeof v!=='object'||sender.zone!=='travel'||!sender.park||sender.table!==undefined)return false
 const p=v as RidePack
 if(Object.keys(p).some(k=>!fields.has(k))||!isSeat(p.host)||!Number.isSafeInteger(p.id)||p.id<=0||
  !Number.isSafeInteger(p.start)||p.start<0||!Number.isInteger(p.count)||p.count<2||p.count>4||
  !Array.isArray(p.members)||p.members.length>p.count||!p.members.every(isSeat)||p.members[0]!==p.host||
  new Set(p.members).size!==p.members.length||!p.members.includes(sender.role)||p.start>0&&p.members.length!==p.count)return false
 const fixed=landmark(p.site)
 if(fixed?p.kind!==fixed.kind:p.site===8?p.kind!=='coaster':p.site===4?p.kind!=='bumper':!stall(p.site)||!isRide(p.kind))return false
 if(p.calm!==undefined&&p.calm!==true||p.bonk!==undefined&&(p.calm||!p.start||!bonkRides.has(p.kind)||!validBonk(p.bonk,sender.role,p.members)))return false
 return p.bumper===undefined||p.site===4&&p.start>0&&validBumper(p.bumper,sender.role===p.host)
}
export function rideParty(me:number){
 let active:RidePack|undefined
 const end=()=>{active=undefined}
 function create(id:number,site:number,kind:Attraction,count:number){
  active={id,host:me,site,kind,count,start:0,members:[me]}
 }
 function join(p:RidePack){
  if(!p.start&&p.members.length<p.count&&p.host!==me)
   active={...p,members:[p.host,me]}
 }
 function match(p:Pose){
  const r=p.fair
  return r&&active&&r.id===active.id&&r.host===active.host&&r.site===active.site&&r.kind===active.kind&&r.count===active.count?r:undefined
 }
 function tick(peers:readonly Pose[],now:number){
  if(!active)return
  const {host,start,count}=active
  if(me===host){
   if(start)return
   const others=peers.filter(p=>p.role!==me&&match(p)).map(p=>p.role).sort()
   active.members=[host,...new Set(others)].slice(0,count)
   // Identical, independently requested rides share a queue. A stable host
   // order avoids two players switching to each other's invitation at once.
   if(!others.length){
    let first:RidePack|undefined
    for(const peer of peers){
     const r=peer.fair
     if(!r||r.host!==peer.role||r.host>=(first?.host??me)||r.start||r.members.length>=count)continue
     if(r.site===active.site&&r.kind===active.kind&&r.count===count)first=r
    }
    if(first){join(first);return}
   }
   if(active.members.length===count)active.start=Math.floor(now)+2250
  }else{
   const lead=peers.find(p=>p.role===host)
   const p=lead&&match(lead)
   if(!p||p.start&&(!p.members.includes(me)||p.start>now+15000)){end();return}
   if(p.start&&!start){
    active={...p,members:[...p.members]}
    delete active.bumper;delete active.bonk;delete active.calm
   }
  }
 }
 return {create,join,tick,end,match,packet:()=>active}
}
