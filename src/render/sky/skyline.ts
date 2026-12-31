import * as T from 'three'
import {skylineSite} from '../../world/sky/skyline.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import type {Region} from '../../world/land/terrain.ts'
import {mason} from './landmarks/mason.ts'
import {terrace} from './landmarks/terrace.ts'
import {monuments} from './landmarks/monuments.ts'

export function skyline(parent:T.Group,id:Region,seed=0){
 if(id==='home')return (_t:number)=>{}
 const site=skylineSite(id,seed),{floor,weather,build}=monuments[id]
 const base=new T.Group()
 base.name=site.name
 base.position.set(site.x/span,site.y/rise,site.z/span)
 base.scale.set(1/span,1/rise,1/span)
 parent.add(base)
 const still=mason(seed+3)
 terrace(still,id,site,seed,floor)
 const frame=build(still,base)
 still.finish(base,'architecture',weather)
 frame(0)
 return frame
}
