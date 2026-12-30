import {capeAt,firstCape} from '../homestead/capes.ts'
import {hillLot,onPlot} from '../build/plots.ts'
import type {Region} from '../land/terrain.ts'
import {awayLimit,isletLimit,regionLimit,type FreePlot} from './free-farm-save.js'

// Everybody's own ground holds a real farm: the home islets, and the yard on
// the hill for a fifth member. Its beds are counted apart from those on the
// shared main island and on the voyages, so none of them take each other's room.
type Point={x:number,z:number}
const memo=new Map<string,boolean>()
// Asked with the numbers a save holds.
export function onIslet(p:Point){
 const key=p.x+'/'+p.z,known=memo.get(key)
 if(known!==undefined)return known
 if(memo.size>=2048)memo.clear()
 const own=firstCape(p.x,p.z)>=0||onPlot(hillLot,p.x,p.z)
 memo.set(key,own);return own
}
export function bedRoom(plots:readonly FreePlot[]|undefined,id:Region,seed:number,p:Point){
 const isle=(q:Point&{region:Region})=>q.region==='home'&&onIslet(q),all=plots??[]
 if(isle({...p,region:id})){const used=all.filter(isle).length;return {used,most:isletLimit,free:isletLimit-used}}
 const others=all.filter(q=>!isle(q)),used=others.filter(q=>q.region===id&&q.seed===seed).length
 return {used,most:regionLimit,free:Math.min(regionLimit-used,awayLimit-others.length)}
}
// New beds on somebody else's ground are for its owner to dig. World metres.
export const othersGround=(role:number,seats:number,x:number,z:number)=>{
 const cape=capeAt(x,z)
 return cape>=0?cape!==role:seats>hillLot&&role!==hillLot&&onPlot(hillLot,x,z)
}
