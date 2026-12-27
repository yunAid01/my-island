import type {PublicBody} from './world-presence-client.ts'
export type CheckpointProof={payload:string,signature:string}
export type CheckpointClaim={v:1,worldId:string,role:number,generation:number,serial:number,issued:number,expires:number,body:PublicBody}
export type CheckpointVerifier=(proof:unknown)=>Promise<CheckpointClaim|null>
export function checkpointProofVerifier(publicKey:JsonWebKey,worldId:string,options?:{clock?:()=>number}):Promise<CheckpointVerifier>

export type CheckpointHint={v:1,serial:number,issued:number,expires:number}
export type CheckpointHintVerifier=(proof:unknown,role:number,generation:number)=>Promise<CheckpointHint|null>
export function checkpointHintVerifier(publicKey:JsonWebKey,worldId:string,options?:{clock?:()=>number}):Promise<CheckpointHintVerifier>
