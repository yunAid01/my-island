import type {FieldHP,SharedHunt} from '../../render/monsters/hunt-sync.ts'
import type {Settlement} from '../../world/land/settlement.ts'

type Result={worldId:string,worldRevision:number,nextSequence:number,monsters:FieldHP[],
 pending:{kills:number,miles:number},home?:Settlement}
type Config={world:string,slot:number,hp:number,send:(c:object)=>Promise<Result>,
 checkpoint:()=>Promise<void>,credit:(home:Settlement)=>void,fail:()=>void}

// Single-encounter local rehearsal. Use the renderer's normal attack contact
// and server-owned health. No fallback to single-player damage or random loot.
export function localHunt({world,slot,hp,send,checkpoint,credit,fail}:Config):SharedHunt{
 let state:FieldHP|undefined,sequence=0,revision=-1,at=0,due=0
 let reading:Promise<void>|undefined,attacking=false,finished=false
 const data=document.body.dataset
 const fresh=()=>!!state&&Date.now()-at<12000
 const entry:SharedHunt['entry']=(id,seed,index,max)=>
  id==='lava'&&seed===0&&index===slot&&max===hp?state:undefined
 const can:SharedHunt['can']=(...args)=>data.trip==='battle'&&!attacking&&!finished&&fresh()&&!!entry(...args)?.hp
 async function receive(c:object){
  const r=await send(c)
  const m=r.monsters?.find(v=>v.slot===slot&&v.region==='lava')
  if(!m||m.maxHp!==hp||!Number.isSafeInteger(m.hp)||m.hp<0||m.hp>hp||!Number.isSafeInteger(m.generation)||
    r.worldId!==world||!Number.isSafeInteger(r.worldRevision)||r.worldRevision<revision||
    !Number.isSafeInteger(r.nextSequence)||r.nextSequence<sequence||r.nextSequence<1)throw Error('Invalid encounter')
  revision=r.worldRevision;sequence=r.nextSequence;state=m;at=Date.now();data.hp=String(m.hp)
  if(m.hp===0&&r.pending.kills===1){
   const saved=await send({op:'redeem',sequence})
   if(saved.worldId!==world||saved.worldRevision<=revision||saved.nextSequence!==sequence+1||
    saved.pending.kills!==0||!saved.home||!Number.isSafeInteger(saved.home.miles))throw Error('Unconfirmed reward')
   finished=true;revision=saved.worldRevision;credit(saved.home)
  }
 }
 async function refresh(){
  if(data.trip!=='battle'||finished||attacking)return
  reading??=receive({op:'read',region:'lava',seed:0}).catch(fail).finally(()=>{reading=undefined})
  await reading
 }
 const attack:SharedHunt['attack']=async(id,seed,index,max)=>{
  if(!can(id,seed,index,max))return false
  attacking=true
  try{
   await reading
   if(!fresh()||!state?.hp||finished)return false
   await checkpoint()
   await receive({op:'attack',region:'lava',seed:0,slot,generation:state.generation,sequence})
   return true
  }catch{fail();return false}finally{attacking=false}
 }
 const tick=()=>{
  if(data.trip==='battle'&&Date.now()>=due){due=Date.now()+1500;void refresh()}
 }
 return {entry,can,refresh,tick,attack,fresh,revision:()=>revision}
}
