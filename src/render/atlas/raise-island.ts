import * as T from 'three'
import type {Slow} from '../../world/slow-work.ts'
import type {IslandId} from '../../world/land/islands.ts'
import {forgeSite} from '../../world/forge/forge-site.ts'
import {retreatSites} from '../../world/travel/retreat-sites.ts'
import {islandPaths} from '../../world/land/island-paths.ts'
import {islandVerge,trailField} from '../../world/land/island-verge.ts'
import {islandLife} from '../../world/quests/island-life.ts'
import {expeditionScale} from '../../world/land/scale.ts'
import {span,rise} from '../../world/travel/journey.ts'
import {skylineSites} from '../../world/sky/skyline.ts'
import {waymarks} from '../land/island-roads.ts'
import {planting,type Verge} from '../land/island-verge.ts'
import type {islandForest} from '../land/island-forest.ts'
import {landscaping} from '../land/land.ts'
import {landmarks} from '../quests/landmarks.ts'
import {life} from '../quests/life.ts'
import {fishingPool} from '../sea/pond.ts'
import {pier} from '../sea/pier.ts'
import {dock} from '../sea/dock/index.ts'
import {sight} from '../hud/sight.ts'
import {gardening} from '../sky/sky.ts'
import {raising} from '../sky/skyline.ts'
import {weather} from '../sky/weather.ts'
import {settling} from '../talk/community.ts'

export type Raised={verge:Verge,visit:(t:number,p?:T.Vector3)=>string,update:(t:number)=>void}
type Site={remote:T.Group,forest:ReturnType<typeof islandForest>,actors:T.Group[],
 /** The player on the ground, or nobody while the map or a crossing is shown. */
 walker:()=>T.Vector3|undefined,cutaway:()=>boolean}
// Builds one travel island. Every `yield` is a place to stop until the next
// frame, so that nobody has to wait for the whole of it at once.
export function* raiseIsland({remote,forest,actors,walker,cutaway}:Site,id:IslandId,seed:number):Slow<Raised>{
 retreatSites(id,seed);yield
 forgeSite(id,seed);yield
 islandPaths(id,seed);yield
 trailField(id,seed);yield
 // Only normalized terrain is stretched. Visitors and buildings use world metres.
 const terrain=new T.Group(),moving:((t:number)=>void)[]=[]
 remote.add(terrain)
 terrain.scale.set(expeditionScale,1,expeditionScale)
 moving.push(yield* landscaping(terrain,id,seed));yield
 if(id==='sky')moving.push(yield* gardening(terrain,seed))
 else landmarks(terrain,id,seed)
 yield
 moving.push(yield* raising(remote,id,seed));yield
 islandLife(id,seed);yield
 const visit=yield* settling(remote,id,seed);yield
 const pool=fishingPool(remote,id,seed);yield
 const flag=pier(remote,id,seed,dock);yield
 forest.show(id,seed);yield
 waymarks(remote,id,seed);yield
 islandVerge(id,seed);yield
 const verge=yield* planting(remote,id,seed);yield
 const reveal=sight(remote,actors,remote.getObjectByName(skylineSites[id].name));yield
 const inhabitants=life(remote,id,seed);yield
 const air=weather(terrain,id,seed,remote)
 remote.scale.set(span,rise,span)
 return {verge,visit,update(t){
  for(const move of moving)move(t)
  air(t);pool?.(t);flag(t);verge.frame(t)
  inhabitants(t,walker())
  reveal(cutaway())
 }}
}
