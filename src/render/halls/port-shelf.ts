import type {Settlement} from '../../world/land/settlement.ts'
import type {Region} from '../../world/land/terrain.ts'
type Shelf=typeof import('./port-seeds.ts')
let shelf:Shelf|undefined
/** Fetches the seed shelf the first time a harbour stall opens, then fills it at once. */
export function portShelf(panel:HTMLElement,s:Settlement,region:Region,link:Parameters<Shelf['portSeeds']>[3]){
 const box=panel.querySelector<HTMLElement>('[data-seeds]');if(!box)return
 const fill=(m:Shelf)=>{if(box.isConnected)m.portSeeds(box,s,region,link)}
 if(shelf)fill(shelf);else void import('./port-seeds.ts').then(m=>fill(shelf=m),()=>{})
}
