// Finds the lanes of the eight travel islands and writes them down, so that no
// player's machine has to search for them on arrival.
//   node --experimental-strip-types tools/surveyed-island-paths.mjs   after a change of an island's ground, trees, homes, sites or lanes
// tests/surveyed-walks.test.mjs fails when the book no longer fits the islands.
import {writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {ids} from '../src/world/land/terrain.ts'
import {planAnew} from '../src/world/land/island-paths.ts'
import {surveyPaths} from '../src/world/land/surveyed-paths.ts'
const file='src/world/land/surveyed-path-legs.ts'
export const surveyIslands=()=>Object.fromEntries([...surveyPaths(()=>ids.filter(id=>id!=='home').forEach(id=>planAnew(id,0)))].map(([key,way])=>[key,way.map(p=>[p.x,p.z])]))
if(import.meta.url===pathToFileURL(process.argv[1]).href){
 const legs=surveyIslands()
 await writeFile(file,'// Written by tools/surveyed-island-paths.mjs. Do not edit by hand.\nexport const islandLegs:Readonly<Record<string,readonly (readonly [number,number])[]>>={\n'+
  // One line for each island.
  ids.map(id=>Object.entries(legs).filter(([k])=>k.startsWith(id+' ')).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',')).filter(Boolean).map(line=>' '+line).join(',\n')+'\n}\n')
 console.log(Object.keys(legs).length+' lanes written to '+file)
}
