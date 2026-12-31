import {forgeSite,forgeBlocked} from '../src/world/forge/forge-site.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {islandPaths} from '../src/world/land/island-paths.ts'
import {ids} from '../src/world/land/terrain.ts'
import {stillGround as ground} from '../src/world/travel/journey.ts'
import {depthAt} from '../src/world/land/basins.ts'
import {islandTrees,treeBlocked} from '../src/world/land/island-trees.ts'
import {isleHomes} from '../src/world/residents/roster/isle-homes.ts'
import {skylineSite,skylineBlocked} from '../src/world/sky/skyline.ts'
import {retreatSites,retreatBlocked} from '../src/world/travel/retreat-sites.ts'

test('all eight expedition trail networks join the pier, four cottages, retreat, forge, landmark and fishing bank',()=>{
 for(const id of ids.slice(1))for(const seed of [0,1,99,...(id==='sky'?[74,86,91]:id==='desert'?[67]:[])]){
  const forge=forgeSite(id,seed)
  const paths=islandPaths(id,seed),trees=islandTrees(id,seed),homes=isleHomes(id,seed)
  const site=skylineSite(id,seed),sites=retreatSites(id,seed)
  const doors=id==='amazon'?13:11
  assert.equal(paths.looks.filter(l=>l==='road').length,doors,id+seed)
  assert.ok(paths.looks.length>doors&&paths.looks.length===paths.lines.length,'smaller ways besides the lanes on '+id+seed)
  assert.equal(paths.lines[0].length,2,'roads use the shore, never a side exit from the pier')
  assert.equal(paths.stops.length,doors)
  for(const {goal} of paths.stops)assert.ok(paths.near(goal.x,goal.z,.01))
  for(const line of paths.lines)for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i]
   const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)*16)
   for(let k=0;k<=n;k++){
    const x=a.x+(b.x-a.x)*k/n,z=a.z+(b.z-a.z)*k/n
    assert.ok(ground(id,seed,x,z)!==null&&!depthAt(id,x,z)&&!treeBlocked(trees,x,z)&&
     !skylineBlocked(site,x,z)&&!forgeBlocked(forge,x,z)&&!retreatBlocked(sites,x,z)&&
     !homes.some(h=>Math.abs(h.x-x)<1.67&&Math.abs(h.z-1.45-z)<1.42),[id,seed,x,z].join('/'))
   }
  }
 }
})

test('landed players can follow the paved branches both ways, and a blocked route defers to the normal pathfinder',()=>{
 for(const id of ids.slice(1)){
  const paths=islandPaths(id,0),pier=paths.stops.find(s=>s.key==='port').goal
  for(const stop of paths.stops){
   if(stop.key==='port')continue
   const {goal}=stop
   for(const [start,end] of [[pier,goal],[goal,pier]]){
    const route=paths.follow(start,end,(x,z)=>ground(id,0,x,z)!==null)
    assert.deepEqual(route.at(-1),end,id+'/'+stop.key)
    assert.deepEqual(paths.follow(start,end,()=>false),[])
   }
  }
 }
})
