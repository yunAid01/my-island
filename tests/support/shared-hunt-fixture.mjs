// Four seats around one shared monster, with replies that can be lost.
import {huntSync} from '../../src/render/monsters/hunt-sync.ts'
import {openProfile} from '../../src/render/online/profile.ts'
import {settlement} from '../../src/world/land/settlement.ts'
import {monsterCatalog,locatedMonster} from '../../server/shared-monster-catalog.mjs'
export const region='lava',seed=0,slot=monsterCatalog(region,seed).find(m=>m.hp===12).slot,maximum=12,now0=Date.now()
export const position=()=>{const m=locatedMonster(region,seed,slot,now0);return {x:m.x,z:m.z,yaw:0}}
export function fixture(){
 let now=now0,revision=0,hp=maximum,generation=0,deadUntil=0
 const sequences=[0,0,0,0],pending=Array.from({length:4},()=>[0,0,0,0]),participants=new Set(),calls=[],notices=[]
 const records=Array.from({length:4},(_,role)=>({revision:1,state:{version:1,role:role%2,home:settlement(null),fish:{},gifts:[],tool:'sword',spot:{zone:region,seed,...position()}}}))
 let refused=0,lag=0,answers=0,loseHit=-1,loseCredit=-1,failRead=false
 const at=()=>now
 const snapshot=role=>({now:now-lag*(answers++%2),availableAt:now0-lag,revision,sequence:sequences[role],pending:[...pending[role]],profileRevision:records[role].revision,monsters:[{region,slot,hp,maxHp:maximum,generation,deadUntil}]})
 async function open(role){
  const memory=new Map()
  const profile=await openProfile(role%2,async body=>{
   const r=records[role]
   if(body.op==='load')return structuredClone(r)
   if(body.revision!==r.revision)return {conflict:true,revision:r.revision}
   r.state=structuredClone(body.state);r.revision++;return {revision:r.revision}
  },{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)},()=>{})
  const sync=huntSync(profile,async cmd=>{
   calls.push([role,cmd.op])
   if(cmd.op==='read'){if(failRead)throw Error('offline');return snapshot(role)}
   if(cmd.op==='attack'){
    if(cmd.generation!==generation||cmd.sequence!==sequences[role]+1||!hp)return undefined
    participants.add(role);sequences[role]++;hp=Math.max(0,hp-3);revision++
    if(!hp){deadUntil=now+50000;for(const member of participants)pending[member]=[27,1,0,0]}
    if(loseHit===role){loseHit=-1;throw Error('lost hit response')}
    return snapshot(role)
   }
   if(refused){refused--;return undefined}
   const earned=pending[role],changed=earned.some(Boolean)
   if(changed){const r=records[role];r.state.home.miles+=earned[0];for(let i=0;i<3;i++)r.state.home.gear[i]+=earned[i+1];r.revision++;pending[role]=[0,0,0,0];revision++}
   if(loseCredit===role){loseCredit=-1;throw Error('lost credit response')}
   return {...snapshot(role),changed,home:structuredClone(records[role].state.home)}
  },m=>notices.push(m),at)
  return {profile,sync}
 }
 return {open,records,calls,notices,pending,at,advance:n=>now+=n,loseAttack:r=>loseHit=r,loseRedeem:r=>loseCredit=r,lagging:n=>lag=n,refuseRedeem:n=>refused=n,offline:v=>failRead=v,
  respawn(){hp=maximum;generation++;deadUntil=0;participants.clear();revision++}}
}
export const strike=s=>s.attack(region,seed,slot,maximum,position())
