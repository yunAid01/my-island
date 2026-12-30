// Finds the ways of the neighbours who live by the clock and writes them down,
// so that no player's machine has to search for them.
//   node --experimental-strip-types tools/surveyed-walks.mjs   after a change of the map, a stop or the running loop
// tests/surveyed-walks.test.mjs fails when the book no longer fits the map.
import {writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {setWestStationLayout} from '../src/world/city/city.ts'
import {selectHillHamlet} from '../src/world/residents/club/hill-hamlet.ts'
import {clubStay,prepareClub} from '../src/world/residents/club/days.ts'
import {hillClubStops} from '../src/world/residents/club/hill-days.ts'
import {coupleStay,coupleStops,prepareCouple} from '../src/world/residents/couple/days.ts'
import {prepareSister,staying as sisterStay,stops as sisterStops} from '../src/world/residents/sister/day.ts'
import {finish} from '../src/world/slow-work.ts'
import {surveyAgain,surveyDone} from '../src/world/residents/life/surveyed-walks.ts'
const file='src/world/residents/life/surveyed-legs.ts'
export function survey(){
 setWestStationLayout(true);selectHillHamlet(4)
 const found=surveyAgain()
 try{
  for(const [id,stops] of Object.entries(hillClubStops))stops.forEach((_,i)=>finish(prepareClub(id,i*clubStay)))
  for(const [id,stops] of Object.entries(coupleStops))stops.forEach((_,i)=>finish(prepareCouple(id,i*coupleStay)))
  sisterStops.forEach((_,i)=>finish(prepareSister(i*sisterStay)))
 }finally{surveyDone();selectHillHamlet(0);setWestStationLayout(false)}
 return Object.fromEntries([...found].map(([key,way])=>[key,way.map(p=>[p.x,p.z])]))
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
 const legs=survey()
 await writeFile(file,'// Written by tools/surveyed-walks.mjs. Do not edit by hand.\nexport const surveyedLegs:Readonly<Record<string,readonly (readonly [number,number])[]>>={\n'+
  Object.entries(legs).map(([k,v])=>' '+JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}\n')
 console.log(Object.keys(legs).length+' ways written to '+file)
}
