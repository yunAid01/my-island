import type {Lease,PublicPeer,PublicTransport} from '../network/world-presence-client.ts'
import type {AccountMovementPort} from '../network/account-authoritative-movement.ts'
import type {BatchMovementPort} from '../network/account-batched-movement.ts'
import type {FarmPort} from '../network/account-farm-preview.ts'
import type {ResourcePort} from '../network/account-resource-preview.ts'
import {validAvatar,type Avatar} from '../../world/wardrobe/avatar.ts'

const capacities={dkrc:5,janghowon:4,healing:4,boksul:2} as const
export const accountSceneCapacity=(world:string)=>Object.hasOwn(capacities,world)?capacities[world as keyof typeof capacities]:0
export type AccountEntryTicket={token:string,worldId:string,role:number,generation:number,expires:number,gameReady:false}
export type AccountPreviewConnection={
 mode:'read-only-account-preview'|'authoritative-account-preview'|'batched-account-preview',budgetVerified:true,lease:Lease,
 movement?:AccountMovementPort,batchMovement?:BatchMovementPort,homeNavigation?:true,farm?:FarmPort,resource?:ResourcePort,
 profile:{worldId:string,revision:number,state:object},avatar?:Avatar,
 transport:PublicTransport,
 // Provider adapter supplies its authenticated cached snapshot; never poll a
 // hosted database for every frame. The synthetic harness uses loopback only.
 rosterSnapshot?():Promise<unknown>
 snapshot():Promise<(Lease&{peers:PublicPeer[]})|null>
}
export type AccountPreviewAdapter={open(ticket:AccountEntryTicket):Promise<AccountPreviewConnection|null>}
const isInteger=(n:number)=>Number.isSafeInteger(n)
export function validAccountTicket(t:AccountEntryTicket,now:number){
 const capacity=accountSceneCapacity(t?.worldId)
 return !!capacity&&t.gameReady===false&&typeof t.token==='string'&&t.token.length<=600&&/^aw1\.[\w-]+\.[\w-]{43}$/.test(t.token)&&
  isInteger(t.role)&&t.role>=0&&t.role<capacity&&isInteger(t.generation)&&t.generation>0&&isInteger(t.expires)&&t.expires>now&&t.expires<=now+900000
}
export async function openAccountPreviewSession(ticket:AccountEntryTicket,adapter:AccountPreviewAdapter,clock=Date.now):Promise<Pick<AccountPreviewConnection,'lease'|'avatar'|'transport'|'snapshot'|'movement'|'batchMovement'|'farm'|'resource'|'rosterSnapshot'|'homeNavigation'>>{
 if(!validAccountTicket(ticket,clock()))throw Error('Invalid account preview ticket')
 // The token is only passed in memory to the trusted private adapter; the
 // browser never decodes the token to choose an identity or claims readiness.
 const result=await adapter.open(ticket)
 if(!result)throw Error('Account preview transport unavailable')
 const {lease,profile}=result
 const modeValid=result.mode==='read-only-account-preview'&&result.movement===undefined&&result.batchMovement===undefined||
  result.mode==='authoritative-account-preview'&&result.batchMovement===undefined&&typeof result.movement?.read==='function'&&typeof result.movement?.move==='function'||
  result.mode==='batched-account-preview'&&result.movement===undefined&&typeof result.batchMovement?.read==='function'&&typeof result.batchMovement?.send==='function'
 const farmValid=result.farm===undefined||result.mode==='batched-account-preview'&&typeof result.farm.read==='function'&&typeof result.farm.send==='function'
 const resourceValid=result.resource===undefined||result.mode==='batched-account-preview'&&result.farm===undefined&&typeof result.resource.read==='function'&&typeof result.resource.send==='function'
 const homeValid=result.homeNavigation===undefined||result.homeNavigation===true&&result.mode==='batched-account-preview'&&typeof result.rosterSnapshot==='function'&&!result.farm&&!result.resource
 const valid=modeValid&&farmValid&&resourceValid&&homeValid&&result.budgetVerified===true&&lease&&profile&&
  lease.worldId===ticket.worldId&&lease.role===ticket.role&&lease.generation===ticket.generation&&
  lease.capacity===accountSceneCapacity(ticket.worldId)&&isInteger(lease.until)&&lease.until>clock()&&lease.until<=ticket.expires&&
  profile.worldId===lease.worldId&&isInteger(profile.revision)&&profile.revision>=0&&profile.state&&typeof profile.state==='object'&&!Array.isArray(profile.state)&&
  (result.avatar===undefined||validAvatar(result.avatar))
 if(!valid){await result.transport?.release().catch(()=>{});throw Error('Invalid account preview connection')}
 // Do not retain or expose mutable profile data to the read-only scene.
 return {lease,avatar:result.avatar,...(result.homeNavigation?{homeNavigation:true as const}:{}),transport:result.transport,snapshot:()=>result.snapshot(),...(typeof result.rosterSnapshot==='function'?{rosterSnapshot:()=>result.rosterSnapshot!()}:{}),...(result.mode==='authoritative-account-preview'?{movement:result.movement}:result.mode==='batched-account-preview'?{batchMovement:result.batchMovement}:{}) ,...(result.farm?{farm:result.farm}:result.resource?{resource:result.resource}:{})}
}
