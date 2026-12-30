import {gameIdentity} from './world-access.js'
import {fireSite,campfireBlocked} from '../src/world/homestead/campfire.ts'
import {walkingGround} from '../src/world/travel/journey.ts'
import {campfireView,startCampfire} from '../src/world/homestead/campfire-event.js'

// Deliberately local, not imported by an API route. A durable per-world CAS and
// server-admitted movement/seat source are required before enabling this.
const enabled=()=>process.env.VERCEL_ENV==='preview'&&process.env.ISLAND_CAMPFIRE_PREVIEW==='1'
const actorFor=v=>v?{world:v.member?.world??'kkuik',role:v.player}:null
const canStart=(actor,p,now)=>p&&p.world===actor.world&&p.role===actor.role&&p.region==='home'&&p.seed===0&&p.mode==='field'&&
 Number.isSafeInteger(p.at)&&p.at<=now&&now-p.at<=4000&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&
 Math.hypot(p.x-fireSite.x,p.z-fireSite.z)<=fireSite.ring+1&&walkingGround('home',0,p.x,p.z)!==null&&!campfireBlocked(p.x,p.z)
export function localCampfirePilot({store,secret,clock=Date.now,verify=gameIdentity,position=()=>null}){
 const identity=header=>enabled()?actorFor(verify(header,secret)):null
 return {
  read(header){
   const actor=identity(header),now=clock()
   if(!actor)return {ok:false,error:'auth'}
   const row=store.load(actor.world)
   if(!row||row.state.world!==actor.world)return {ok:false,error:'world'}
   return {ok:true,revision:row.revision,sequence:row.state.sequences[actor.role],view:campfireView(row.state,now)}
  },
  start(header,body){
   const actor=identity(header),now=clock()
   if(!actor)return {ok:false,error:'auth'}
   if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).sort().join(',')!=='op,sequence'||body.op!=='start')return {ok:false,error:'invalid'}
   for(let n=0;n<4;n++){
    const row=store.load(actor.world)
    if(!row||row.state.world!==actor.world)return {ok:false,error:'world'}
    const next=structuredClone(row.state),replay=body.sequence===next.sequences[actor.role]&&body.sequence>0
    if(!replay&&!canStart(actor,position(actor,now),now))return {ok:false,error:'position'}
    const reply=startCampfire(next,actor.role,body.sequence,now)
    if(!reply.ok||reply.replayed)return {...reply,revision:row.revision}
    if(store.commit(actor.world,row.revision,next))return {...reply,revision:row.revision+1}
   }
   return {ok:false,error:'conflict'}
  }
 }
}
