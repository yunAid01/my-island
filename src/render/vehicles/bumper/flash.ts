import * as T from 'three'
import {bumperRound} from '../../../world/park/bumper.ts'
import {group} from '../../pets/toys.ts'
import {carve} from '../../parts/carvings.ts'
import {ivory,gold,pi,mould} from './parts.ts'

export function flashPool(parent:T.Group){
 const pool=Array.from({length:7},()=>{
  const root=group(parent)
  root.name='bumper-sparks';root.visible=false
  const burst=mould(root,'bumper-burst','burst',p=>{
   for(let j=0;j<10;j++){
    const a=j*pi/5
    const glint=group(p)
    glint.rotation.y=a
    carve('spark',glint,j%2?ivory:gold,0,j%3*.122,.433+j%2*.253,.091,.158,.032).rotation.x=.793
   }
  })
  const star=carve('spark',root,gold,0,.571,0,.291,.419,.058)
  star.rotation.x=-.746
  return {root,burst,star,age:1,strength:1}
 })
 let cursor=0
 function tick(dt:number,hits:ReturnType<typeof bumperRound>['hits']){
  for(const hit of hits.slice(-pool.length)){
   const fx=pool[cursor]!
   cursor=(cursor+1)%pool.length
   fx.root.position.set(hit.x,.498,hit.z)
   fx.star.visible=hit.scored
   fx.age=0;fx.strength=.79+Math.min(.74,hit.strength*.051)
  }
  for(const fx of pool){
   fx.age+=dt
   const t=fx.age/.396
   fx.root.visible=t<1
   if(!fx.root.visible)continue
   fx.burst.scale.setScalar((.46+1.8*t)*fx.strength*(1-t**4))
   fx.burst.position.y=.572*Math.sin(t*pi)
   fx.burst.rotation.y=t*.839
   fx.star.position.y=.591+2.343*t
   fx.star.scale.setScalar(.39*(1-t*t))
  }
 }
 return tick
}
