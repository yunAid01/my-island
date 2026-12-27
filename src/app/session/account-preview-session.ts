import type {Lease,PublicPeer,PublicTransport} from '../network/world-presence-client.ts'
import type {AccountMovementPort} from '../network/account-authoritative-movement.ts'
import {validAvatar,type Avatar} from '../../world/avatar.ts'

const capacities={dkrc:5,janghowon:4,healing:4,boksul:2} as const
export type AccountEntryTicket={token:string,worldId:string,role:number,generation:number,expires:number,gameReady:false}
export type AccountPreviewConnection={
 mode:'read-only-account-preview'|'authoritative-account-preview',budgetVerified:true,lease:Lease,
 movement?:AccountMovementPort,
 profile:{worldId:string,revision:number,state:object},avatar?:Avatar,
 transport:PublicTransport,
 // Provider adapter supplies its authenticated cached snapshot; never poll a
 // hosted database for every frame. The synthetic harness uses loopback only.
 snapshot():Promise<(Lease&{peers:PublicPeer[]})|null>
}
export type AccountPreviewAdapter={open(ticket:AccountEntryTicket):Promise<AccountPreviewConnection|null>}
const isInteger=(n:number)=>Number.isSafeInteger(n)
export function validAccountTicket(t:AccountEntryTicket,now:number){
 const capacity=capacities[t?.worldId as keyof typeof capacities]
 return !!capacity&&t.gameReady===false&&typeof t.token==='string'&&t.token.length<=600&&/^aw1\.[\w-]+\.[\w-]{43}$/.test(t.token)&&
  isInteger(t.role)&&t.role>=0&&t.role<capacity&&isInteger(t.generation)&&t.generation>0&&isInteger(t.expires)&&t.expires>now&&t.expires<=now+900000
}
export async function openAccountPreviewSession(ticket:AccountEntryTicket,adapter:AccountPreviewAdapter,clock=Date.now){
 if(!validAccountTicket(ticket,clock()))throw Error('Invalid account preview ticket')
 // The token is only passed in memory to the trusted private adapter; the
 // browser never decodes the token to choose an identity or claims readiness.
 const result=await adapter.open(ticket)
 if(!result)throw Error('Account preview transport unavailable')
 const {lease,profile}=result
 const modeValid=result.mode==='read-only-account-preview'&&result.movement===undefined||result.mode==='authoritative-account-preview'&&typeof result.movement?.read==='function'&&typeof result.movement?.move==='function'
 const valid=modeValid&&result.budgetVerified===true&&lease&&profile&&
  lease.worldId===ticket.worldId&&lease.role===ticket.role&&lease.generation===ticket.generation&&
  lease.capacity===capacities[ticket.worldId as keyof typeof capacities]&&isInteger(lease.until)&&lease.until>clock()&&lease.until<=ticket.expires&&
  profile.worldId===lease.worldId&&isInteger(profile.revision)&&profile.revision>=0&&profile.state&&typeof profile.state==='object'&&!Array.isArray(profile.state)&&
  (result.avatar===undefined||validAvatar(result.avatar))
 if(!valid){await result.transport?.release().catch(()=>{});throw Error('Invalid account preview connection')}
 // Do not retain or expose mutable profile data to the read-only scene.
 return {lease,avatar:result.avatar,transport:result.transport,snapshot:()=>result.snapshot(),...(result.mode==='authoritative-account-preview'?{movement:result.movement}:{})}
}
