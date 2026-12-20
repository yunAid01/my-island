import type {Pose} from './pair.ts'
import type {Settlement} from './settlement.ts'

type Sample=Pick<Pose,'action'|'plot'|'age'|'garden'>
type Plots=Settlement['plots']
type Cover={i:number,old:Plots[number]}
export const farmContact=.9,farmDuration=1.65

// Keep authoritative plot state intact while the renderer and menu show the
// pre-contact soil. Late packets may advance the current action, never rewind it.
export function farmMotion(){
 let last:Sample|null=null,start=0,cover:Cover|undefined
 const age=(t:number)=>last?Math.min(farmDuration,Math.max(0,t-start)):farmDuration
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
