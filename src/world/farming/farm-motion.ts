import type {Pose} from '../talk/pair.ts'
import type {Settlement} from '../land/settlement.ts'

type Sample=Pick<Pose,'action'|'plot'|'age'|'garden'>
type Plots=Settlement['plots']
type Cover={i:number,old:Plots[number]}
export const farmContact=.9,farmDuration=1.65
export const workBeats=[farmContact,1.8,2.7]
export function workDuration(action:string){
 if(action==='dig'||action==='harvest')return 3.45
 if(action==='plant'||action==='water')return 2.1
 return farmDuration
}
// Visual ID only. Four field crops followed by apple, citrus and peach.
export function validHarvestCrop(value:unknown):value is number{
 return typeof value==='number'&&Number.isInteger(value)&&value>=0&&value<7
}

// Keep authoritative plot state intact while the renderer and menu show the
// pre-contact soil. Late packets may advance the current action, never rewind it.
export function farmMotion(){
 let last:Sample|null=null,start=0,cover:Cover|undefined
 const age=(t:number)=>last?Math.min(workDuration(last.action),Math.max(0,t-start)):farmDuration
 function observe(p:Sample|null,t:number,plots:Plots,revision:number){
  if(p===last)return
  if(!p){last=null;cover=undefined;return}
  const same=last&&last.action===p.action&&last.plot===p.plot
  if(same)start=Math.min(start,t-p.age)
  else{
   start=t-p.age
   const i=p.plot
   cover=i!==undefined&&p.age<farmContact&&(p.garden??0)>revision&&plots[i]
    ?{i,old:{...plots[i]!}}:undefined
  }
  last=p
 }
 function display(plots:Plots,t:number,local?:Cover){
  const remote=age(t)<farmContact?cover:undefined
  if(!remote&&!local)return plots
  const visual=plots.slice()
  if(remote)visual[remote.i]=remote.old
  if(local)visual[local.i]=local.old
  return visual
 }
 return {observe,age,display}
}

// Only an accepted server command can publish a visible common farming action.
// No plot index or private field data is included in the public pose.
export function commonFarmMotion(op:string,changed:boolean,crop?:number){
 if(!changed||!['dig','plant','water','harvest','restore','expand'].includes(op))return
 return {action:op==='restore'||op==='expand'?'dig':op,crop:op==='harvest'&&validHarvestCrop(crop)?crop:undefined}
}
