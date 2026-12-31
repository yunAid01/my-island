import {onIslet} from './home-beds.ts'
import {refundEast} from './meadow.ts'
import type {Settlement} from '../land/settlement.ts'

// The day the beds of 꾸익섬 became everybody's: what grew in one's own goes into
// one's own bag, ripe or not, and the price of the eastern beds comes back. Beds on
// the home islet and on the voyages stay as they are. The caller writes the mark
// that this is done into the same save, so it happens once.
export type Handover={crops:number,miles:number}
/** `from`: the first bed that was the player's own; the ones before it are already shared. */
export function handOver(s:Settlement,from:number):Handover{
 let crops=0
 const keep=(p:{crop:number}|null)=>{
  if(!p||p.crop<0)return
  s.stock[p.crop]=(s.stock[p.crop]??0)+1;crops++
 }
 s.plots.forEach((p,i)=>{if(i>=from){keep(p);s.plots[i]={crop:-1,watered:-1,dug:false}}})
 s.meadow?.beds.forEach(keep);delete s.meadow
 const lawn=s.freePlots?.filter(p=>p.region==='home'&&!onIslet(p))??[]
 lawn.forEach(keep)
 if(lawn.length)s.freePlots=s.freePlots!.filter(p=>!lawn.includes(p))
 return {crops,miles:refundEast(s)}
}
