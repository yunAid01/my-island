import {buyDecor,changeDecor,decorShop} from '../../../src/world/plaza/village-decor.ts'
import {onPlot,plotHome} from '../../../src/world/build/plots.ts'
import {decode} from '../../../src/world/build/pieces.ts'
import {inside} from '../../../src/world/build/shape.ts'
import {kindOf} from '../../../src/world/build/kinds.ts'
import {toSaved,toWorld} from '../../../src/world/homestead/isle-frame.ts'
import {transferTank} from '../../../src/world/homes/home-tank.ts'
import {donateBug} from '../../../src/world/nature/insects.ts'
import {upgradeCost} from '../../../src/world/land/settlement.ts'
import {houseDuration} from '../../../src/world/construction/catalog.ts'
import {gardenAction,species} from '../../../src/world/construction/garden.ts'

// Saved coordinates can differ from terrain coordinates after an island move.
function decorate(home,role,action,i){
 const item=home.decor?.[i]
 if(!Number.isInteger(i)||i<0||!item||!['bench','bloom','light','fir'].includes(item[0]))return false
 if(action==='bag')return !changeDecor(home,i,'bag')
 const pieces=decode(role,home.build)
 if(pieces.length*8!==(home.build??'').length)return false
 function tryAt(x,z,turn){
  const w=toWorld(x,z)
  if(!onPlot(role,w.x,w.z)||pieces.some(p=>{
   const k=kindOf(p.code)
   return [k.base,...k.solids].some(b=>inside(p,b,w.x,w.z,1.5))
  }))return false
  return !changeDecor(home,i,[x,z,turn])
 }
 if(action==='rotate')return item.length===4&&tryAt(item[1],item[2],(item[3]+1)%4)
 if(item.length!==1)return false
 const h=plotHome(role)
 for(let radius=5;radius<=14;radius++)for(let dx=-radius;dx<=radius;dx++){
  const v=toSaved(Math.round(h.x)+dx,Math.round(h.z)+radius)
  if(v&&tryAt(v.x,v.z,0))return true
 }
 return false
}
export function applyLife(state,life,role,action,now){
 const [type,value]=action,h=state.home
 if(type==='upgrade'||type==='finish'){
  if(action.length!==1)return false
  const level=h.levels[role]
  if(type==='finish'){
   if(!life.job||life.job.from!==level||now<life.job.finishedAt)return false
   h.levels[role]++;life.job=null
   return true
  }
  if(level>=3||life.job)return false
  const cost=upgradeCost(level)
  if(h.wood<cost.wood||h.miles<cost.miles)return false
  life.job={from:level,finishedAt:now+houseDuration[level+1]}
  h.wood-=cost.wood;h.miles-=cost.miles
  return true
 }
 if(action.length!==2)return false
 if(type==='deposit'||type==='retrieve')return typeof value==='string'&&transferTank(state,type,value)
 if(type==='donate')return donateBug(h,value)
 if(type==='buy')return ['bench','bloom','light','fir'].includes(value)&&!buyDecor(h,decorShop.findIndex(d=>d.kind===value))
 if(['place','rotate','bag'].includes(type))return decorate(h,role,type,value)
 if(type!=='plant'&&type!=='water')return false
 const g=life.garden
 if(typeof value!=='string'||!g.inventory.every(s=>Object.hasOwn(species,s.species)))return false
 const r={worldId:g.worldId,actor:'owner',revision:g.revision,now}
 const a=type==='plant'?{type,id:value,zone:'personal',habitat:'woodland',season:['winter','spring','summer','autumn'][Math.floor(((new Date(now).getUTCMonth()+1)%12)/3)],weather:'clear'}:{type,id:value}
 const next=gardenAction(g,{worldId:g.worldId,members:g.members},r,a)
 if(!next)return false
 life.garden=next
 return true
}
