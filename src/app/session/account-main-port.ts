import type {connect} from '../../render/online/live.ts'
import type {Profile} from '../../render/online/profile.ts'
import type {PublicBody} from '../network/world-presence-client.ts'
import type {FarmView} from '../network/account-farm-preview.ts'
import type {interior} from '../../render/room/room.ts'

// No credentials or general purpose writes in the legacy scene. The private
// controller owns the lease, snapshots, server checkpoints and narrow commands.
type Root={visible:boolean,position:{x:number,y:number,z:number}}
export type MainPort={
 privateRequest?:import('../private-content.ts').PrivateRequest,
 look:Pick<PublicBody,'avatar'|'hair'>,
 role:number,worldId:string,capacity:number,profile:Profile,live:ReturnType<typeof connect>,
 hunt?:import('../../render/monsters/hunt-sync.ts').SharedHunt,
 prepare:(phase:'compile'|'draw')=>Promise<void>,
 join:(room:ReturnType<typeof interior>,actor:Parameters<ReturnType<typeof interior>['visit']>[0],
  cross:()=>void,busy:()=>boolean,equip:()=>void)=>Promise<void>,input:(x:number,z:number)=>PublicBody,
 drawn:(actors:readonly {root:Root}[],badge:HTMLElement)=>void
}
export function requireLocalGame(port:MainPort,body:HTMLElement){
 if(location.hostname!=='127.0.0.1'||body.dataset.role!==undefined||body.dataset.channel!==undefined||
    !port?.profile.ready()||!port.live.ready()||port.role<0||port.role>=port.capacity||
    !Number.isInteger(port.role)||!Object.hasOwn(capacities,port.worldId)||capacities[port.worldId]!==port.capacity)
  throw Error('Local session denied')
}
const capacities:Record<string,number>={dkrc:5,janghowon:4,healing:4,boksul:2}

// Scene construction, shader warm-up and the first GPU readback can each
// block the event loop. Check between stages instead of relying on a timer.
export function startupLease(until:()=>number,active:()=>boolean,renew:()=>Promise<void>,clock=Date.now){
 return async()=>{
  const prior=until()
  if(!active()||!Number.isSafeInteger(prior)||prior<=clock())throw Error('Closed')
  if(prior-clock()<35000){
   await renew()
   if(!Number.isSafeInteger(until())||until()<=prior)throw Error('Lease not renewed')
  }
  if(!active()||until()<=clock())throw Error('Closed')
 }
}

export function mirrorWindmill(home:Profile['state']['home'],v:FarmView,worldId:string){
 if(v.worldId!==worldId||v.plots.length!==4||home.plots.length!==12)throw Error('Field shape mismatch')
 home.plots.splice(0,4,...structuredClone(v.plots))
 home.miles=v.miles;home.can=!!v.hasCan;home.stock=[...v.stock];home.seeds=[...v.seeds]
}
