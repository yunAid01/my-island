import type {PublicBody,PublicPeer} from './world-presence-client.ts'
import type {CheckpointVerifier,CheckpointHintVerifier} from './account-checkpoint-proof.mjs'
export function accountRealtimeTransport(options:{worldId:string,role:number,generation:number,origin:string,publishableKey:string,onPose?:(p:PublicPeer&{expires?:number})=>void,onHint?:(h:{role:number,generation:number,serial:number,expires:number})=>void,hintVerifier?:CheckpointHintVerifier,checkpointVerifier?:CheckpointVerifier,stableRefresh?:boolean,readOnly?:boolean,clock?:()=>number,openSocket?:(url:string)=>WebSocket}):{
 install(grant:unknown):boolean,publish(body:PublicBody):boolean,publishCheckpoint(proof:unknown):Promise<boolean>,publishHint(proof:unknown):Promise<boolean>,tick():void,ready():boolean,connected():boolean,stop():void
}
