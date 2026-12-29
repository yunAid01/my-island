import type {AccountEntryTicket} from '../session/account-preview-session.ts'
import type {PublicFarmField} from '../../world/farming/account-public-field.ts'
import type {Lease,PublicPeer} from './world-presence-client.ts'
export function accountPeerReader(ticket:AccountEntryTicket,options:{lease:()=>Lease|null,send?:typeof fetch,clock?:()=>number,farmEvents?:boolean}):{
 read(reserveFresh?:()=>boolean):Promise<(Lease&{peers:PublicPeer[],farmField?:PublicFarmField})|null>
 current():(Lease&{peers:PublicPeer[],farmField?:PublicFarmField})|null
 drainFarmEvents():PublicPeer[]
 stop():void
}
