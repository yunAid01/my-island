import * as T from 'three'
import {group} from '../pets/toys.ts'
import {parkGrove,forestBelt,strands} from './island/trees.ts'
import {meadow} from './island/meadow.ts'
import {shore,paving,pier} from './island/land.ts'
import {stall,gardens} from './island/stalls.ts'

export function parkIsland(scene:T.Scene){
 const root=group(scene)
 root.name='park-island'
 const waves=shore(root),flags=strands(root)
 gardens(root)
 meadow(root)
 root.add(paving(),pier(),stall(true),stall(false))
 forestBelt(scene)
 return {timber:parkGrove(scene),tick(t:number){
  flags(t)
  waves.flashes.position.x=.32*Math.sin(.73*t)
  waves.flashes.position.z=.235*Math.cos(.574*t)
  waves.water.tick(t)
 }}
}
