import {emptyFixedGarden,validFixedGarden} from './fixed-canonical.ts'
import {stage,type Settlement} from '../land/settlement.ts'
export type PublicFarmField={revision:number,plots:Settlement['plots'],phases:number[],now:number}
const exact=(v:unknown,keys:string[]):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
export function projectPublicFarmField(raw:unknown,now:number):PublicFarmField|null{
 if(!exact(raw,['revision','plots'])||!Number.isSafeInteger(now)||now<0)return null
 const row={revision:raw.revision,plots:raw.plots,ledgers:emptyFixedGarden().ledgers}
 if(!validFixedGarden(row))return null
 return {revision:row.revision,plots:structuredClone(row.plots),phases:row.plots.map(p=>stage(p,now)),now}
}
export function validPublicFarmField(value:unknown):value is PublicFarmField{
 if(!exact(value,['revision','plots','phases','now'])||typeof value.now!=='number')return false
 const projected=projectPublicFarmField({revision:value.revision,plots:value.plots},value.now)
 return !!projected&&Array.isArray(value.phases)&&value.phases.length===4&&Object.keys(value.phases).length===4&&value.phases.every((v,i)=>v===projected.phases[i])
}
