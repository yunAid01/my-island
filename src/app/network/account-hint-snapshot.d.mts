import type {Lease,PublicPeer} from './world-presence-client.ts'
type AccountPeerSnapshot=Lease&{peers:PublicPeer[]}
export function accountHintSnapshot(options:{reader:{read():Promise<AccountPeerSnapshot|null>,stop():void},active:()=>boolean,onSnapshot:(v:AccountPeerSnapshot|null)=>void,retries?:number,clock?:()=>number,setTimer?:typeof setTimeout,clearTimer?:typeof clearTimeout}):{baseline():boolean,hint(h:{expires:number}):boolean,stop():void}
