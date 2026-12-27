import type {AccountEntryTicket} from '../session/account-preview-session.ts'
import type {Lease,PublicPeer} from './world-presence-client.ts'
export function openAccountProviderObserver(ticket:AccountEntryTicket,options:{publishableKey:string,onPose:(peer:PublicPeer)=>void,send?:typeof fetch,openSocket?:(url:string)=>WebSocket,clock?:()=>number}):Promise<{
 kind:'provider-observer-not-game-ready',ready:()=>boolean,lease:()=>Lease|null,refresh:()=>Promise<boolean>,tick:()=>Promise<boolean>,stop:()=>Promise<void>
}>
