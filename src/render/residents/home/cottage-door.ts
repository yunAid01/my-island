import type {cottageVisit} from './cottage-visit.ts'

type Visit=ReturnType<typeof cottageVisit>
// Rooms, furniture and pastimes of the neighbours' homes come in after the start.
// A knock that is quicker than the download is answered as soon as it is here.
export function cottageDoor(...args:Parameters<typeof cottageVisit>):Visit{
 let visit:Visit|undefined
 const ready=import('./cottage-visit.ts').then(m=>visit=m.cottageVisit(...args))
 ready.catch(()=>{})
 return {
  draw:(...now)=>!!visit?.draw(...now),
  enter:(...who)=>{if(visit)visit.enter(...who);else void ready.then(v=>v.enter(...who),()=>{})},
  inside:()=>!!visit?.inside()
 }
}
