import * as T from 'three'
import {skylineSite} from '../../world/sky/skyline.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import {finish,type Slow} from '../../world/slow-work.ts'
import type {Region} from '../../world/land/terrain.ts'
import {mason} from './landmarks/mason.ts'
import {terrace} from './landmarks/terrace.ts'
import {monuments} from './landmarks/monuments.ts'

export const skyline=(parent:T.Group,id:Region,seed=0)=>finish(raising(parent,id,seed))
/** The same monument in small steps, for an island that is built between frames. */
export function* raising(parent:T.Group,id:Region,seed=0):Slow<(t:number)=>void>{
 if(id==='home')return ()=>{}
 const site=skylineSite(id,seed),{floor,weather,build}=monuments[id]
 const base=new T.Group()
 base.name=site.name
 base.position.set(site.x/span,site.y/rise,site.z/span)
 base.scale.set(1/span,1/rise,1/span)
 parent.add(base)
 const still=mason(seed+3)
 terrace(still,id,site,seed,floor)
 yield
 const frame=build(still,base)
 yield
 still.finish(base,'architecture',weather)
 frame(0)
 return frame
}
