// Finds the places where wild monsters may stand on each travel island, and the server's
// list of what they are. Run again after moving trees, houses or coasts of an island.
// node tools/monsters/roaming-spots.mjs [--dry]
import {execFile} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {promisify} from 'node:util'
import {ids} from '../../src/world/land/terrain.ts'
import {harbor} from '../../src/world/harbor/harbor.ts'
import {isleHomes} from '../../src/world/residents/roster/isle-homes.ts'
import {islandPaths} from '../../src/world/land/island-paths.ts'
import {islandTrees} from '../../src/world/land/island-trees.ts'
import {retreatSites,retreatReserved} from '../../src/world/travel/retreat-sites.ts'
import {skylineSite,skylineReserved} from '../../src/world/sky/skyline.ts'
import {forgeSite,forgeReserved} from '../../src/world/forge/forge-site.ts'
import {depthAt} from '../../src/world/land/basins.ts'
import {landing,stillGround} from '../../src/world/travel/journey.ts'
import {spanFor} from '../../src/world/land/scale.ts'
import {fieldFooting} from '../../src/world/monsters/field-monsters.ts'
import {slotCount,wildMonster} from '../../src/world/monsters/roster.ts'
// Two places of every eight lie on the wide outer land, the others where people walk most.
const cell=.75,each=9,seed=0,middle=82
export function survey(id){
 const memo=new Map(),reach=Math.round(20*spanFor(id)/cell)
 const at=(i,j)=>{const k=i*4096+j;let y=memo.get(k);if(y===undefined){y=stillGround(id,seed,i*cell,j*cell);memo.set(k,y)}return y}
 const floor=(x,z)=>stillGround(id,seed,x,z)
 // Everywhere a visitor can walk to from the pier.
 const [from]=landing(id,seed),start=[Math.round(from.x/cell),Math.round(from.z/cell)],seen=new Set([start[0]*4096+start[1]]),queue=[start]
 for(let q=0;q<queue.length;q++){const [i,j]=queue[q];for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a,v=j+b,k=u*4096+v;if(Math.abs(u)>reach||Math.abs(v)>reach||seen.has(k))continue;const h=at(u,v);if(h===null)continue;seen.add(k);queue.push([u,v])}}
 const port=harbor(id,seed),residents=isleHomes(id,seed),{stops}=islandPaths(id,seed),trees=islandTrees(id,seed),retreat=retreatSites(id,seed),sky=skylineSite(id,seed),forge=forgeSite(id,seed)
 const clear=(x,z,r)=>Math.hypot(x-port.x,z-port.start)>13+r&&!residents.some(p=>Math.hypot(x-p.x,z-p.z)<9+r)&&!stops.some(p=>Math.hypot(x-p.goal.x,z-p.goal.z)<5+r)&&!trees.some(p=>Math.hypot(x-p.x,z-p.z)<(r?r+1.1:1.9))&&
  !retreatReserved(retreat,x,z)&&!skylineReserved(sky,x,z,r)&&!forgeReserved(forge,x,z,r)&&!depthAt(id,x,z)
 // How far a creature of this girth may stroll here: the whole round, a small one, or none.
 const room=(x,z,r)=>{
  if(!clear(x,z,r)||fieldFooting(floor,x,z,r)===null)return -1
  const y=floor(x,z);if(y===null||id!=='deep'&&y<.1)return -1
  for(const patrol of [1,.6,.3]){let ok=true;for(let k=0;k<12&&ok;k++){const a=k*Math.PI/6,u=x+1.74*patrol*Math.cos(a),v=z+1.41*patrol*Math.sin(a),h=fieldFooting(floor,u,v,Math.max(.45,r));ok=h!==null&&Math.abs(h-y)<1.3&&!trees.some(p=>Math.hypot(u-p.x,v-p.z)<r+.7)};if(ok)return patrol}
  return r?0:-1
 }
 return {cells:queue.map(([i,j])=>[i*cell,j*cell]),room}
}
const shuffled=(list,salt)=>{let s=salt;const next=()=>(s=Math.imul(s,48271)>>>0)/2**32,out=[...list];for(let i=out.length-1;i>0;i--){const j=Math.floor(next()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
async function choose(id){
 const {overhead}=await import('./overhead.mjs')
 const {cells,room}=survey(id),under=overhead(id),pool=shuffled(cells,ids.indexOf(id)*7919+17),slots=Array.from({length:slotCount},(_,slot)=>({slot,...wildMonster(id,slot)})),rows=slots.map(()=>[]),taken=[]
 // Large ones choose first; then everybody takes one place in turn. Three places lie on one screen, so that
 // a beaten monster can come back near its hunter; the next three are as far from those as the island allows.
 const order=[...slots].sort((a,b)=>b.radius-a.radius)
 const near=pool.filter(([x,z])=>Math.hypot(x,z)<middle),wide=pool.filter(([x,z])=>Math.hypot(x,z)>=middle)
 for(let round=0;round<each;round++)for(const m of order){
  const mine=rows[m.slot],group=round%3?mine.slice(-(round%3)):[];let found
  for(const [own,others] of group.length?[[8,4.8],[8,4.2],[8,3.6],[6.5,3]]:[[34,5.4],[22,4.8],[12,4.2],[8,3.6]]){
   for(const [x,z] of group.length?pool:round===3&&wide.length?wide:near){
    if(group.length&&Math.hypot(group[0].x-x,group[0].z-z)>14)continue
    if(taken.some(p=>Math.hypot(p.x-x,p.z-z)<others+(p.r+m.radius)*.75)||mine.some(p=>Math.hypot(p.x-x,p.z-z)<own))continue
    const patrol=room(x,z,m.radius);if(patrol<0||under(x,z,m.radius+.5))continue
    found={x,z,r:m.radius,patrol};break
   }
   if(found)break
  }
  if(!found)continue
  mine.push(found);taken.push(found)
 }
 return rows
}
const digits=n=>String.fromCharCode(63+(n>>6),63+(n&63))
const only=process.argv.find(a=>a.startsWith('--one='))?.slice(6)
if(only)console.log(JSON.stringify(await choose(only)))
else if(process.argv[1].endsWith('roaming-spots.mjs')){
 const text=[],list=[],islands=ids.slice(1),found={},next=[...islands]
 // Four islands at a time: each needs its whole scenery built and looked at from above.
 await Promise.all(Array.from({length:4},async()=>{while(next.length){const id=next.shift();found[id]=JSON.parse((await promisify(execFile)(process.execPath,[...process.execArgv,process.argv[1],'--one='+id],{maxBuffer:1e7})).stdout)}}))
 for(const id of islands){
  const rows=found[id],all=rows.flat()
  console.log(id,all.length,'places, fewest',Math.min(...rows.map(r=>r.length)),'standing still',all.filter(p=>!p.patrol).length,'widest',Math.round(Math.max(...all.map(p=>Math.hypot(p.x,p.z)))))
  text.push(` ${id}:${JSON.stringify(rows.map(r=>r.map(p=>digits(Math.round(p.x*10)+2048)+digits(Math.round(p.z*10)+2048)+String.fromCharCode(63+Math.round(p.patrol*10))).join('')).join(' '))}`)
  for(let slot=0;slot<slotCount;slot++){const {hp,worth,reach}=wildMonster(id,slot);list.push({region:id,slot,hp,worth,reach:+reach.toFixed(4)})}
 }
 if(!process.argv.includes('--dry')){
  writeFileSync('src/world/monsters/roaming-spots.js',`// Made by tools/monsters/roaming-spots.mjs. Five letters a place, two each for x and z in tenths
// of a metre and one for the stroll; a space parts the slots. It is part of the first download.
const packed={
${text.join(',\n')}
}
const at=(s,i)=>s.charCodeAt(i)-63,wide=(s,i)=>at(s,i)*64+at(s,i+1)-2048
/** For every slot: x and z in tenths of a metre, stroll in hundredths. */
export const spotRows=Object.fromEntries(Object.entries(packed).map(([id,all])=>[id,all.split(' ').map(s=>Array.from({length:s.length/5},(_,i)=>[wide(s,i*5),wide(s,i*5+2),at(s,i*5+4)*10]).flat())]))
`)
  writeFileSync('server/four-worlds/monsters.json','[\n'+list.map(m=>' '+JSON.stringify(m)).join(',\n')+'\n]\n')
 }
}
