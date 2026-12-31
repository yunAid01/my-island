import type {retreatPanel} from './retreat-panel.ts'
import {islandParts} from './island-parts.ts'

type Panel=ReturnType<typeof retreatPanel>
export type Retreats=Omit<Panel,'key'>
// The villa, field, forge and dungeon of a travel island. At home there is
// nothing for it to do, so it may come in after the start.
export function retreats(...args:Parameters<typeof retreatPanel>):Retreats{
 let panel:Panel|undefined
 // Taken here, so its keys keep their turn before those of the island itself.
 window.addEventListener('keydown',e=>panel?.key(e),true)
 void islandParts().then(([,m])=>{panel=m.retreatPanel(...args)},()=>{})
 return {
  nearby:(...spot)=>panel?.nearby(...spot),
  blocked:(x,z)=>!!panel?.blocked(x,z),
  open:()=>!!panel?.open(),
  update:(...now)=>panel?.update(...now),
  draw:(...to)=>!!panel?.draw(...to)
 }
}
