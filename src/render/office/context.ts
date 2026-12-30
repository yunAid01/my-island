import type {Settlement} from '../../world/land/settlement.ts'
import type {Job} from '../../world/office/ledger.ts'

export type Letter={id:string,role:number,to:number,text:string,time:number}
export type OfficeContext={
 farm:{state:()=>Settlement,now:()=>number,
  bed:(job:Job,i:number,crop?:number)=>void,grass:(job:Job,i:number,crop?:number)=>void,free:(job:Job,p:{x:number,z:number},crop?:number)=>void},
 busy:()=>boolean,outdoors:()=>boolean,me:()=>number,names:readonly string[],
 chat:{log:HTMLElement,say:(text:string)=>boolean,seen:()=>void},
 mail:{read:()=>Promise<{letters:Letter[]}>,send:(text:string,to:number)=>Promise<string>}|null,
 still:(on:boolean)=>void,reset:()=>void
}
