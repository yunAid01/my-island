import * as T from 'three'
import {extraFurniture} from '../../world/homes/appliances.ts'
import {batch,group} from '../pets/toys.ts'
import {themeFurniture,themeStart} from '../../world/homes/theme-furniture.ts'
import {themeBuilds} from './theme-furniture.ts'
import type {Motion} from './appliances/parts.ts'
import {television,globe,carousel} from './appliances/fun.ts'
import {bed,chair,dining,dresser,wardrobe,rug,curtains} from './appliances/bedroom.ts'
import {fridge,counter,sink} from './appliances/kitchen.ts'

const motion=new WeakMap<T.Group,{pose:Motion,phase:number}>()
const builds=[bed,chair,dining,dresser,wardrobe,rug,curtains,fridge,counter,sink,television,globe,carousel]
export function applianceModel(parent:T.Object3D,index:number){
 const node=group(parent),base=group(node)
 node.name='furniture-'+index
 const themed=index-themeStart
 const pose=themed>=0?themeBuilds[themed]!(node,themeFurniture[themed]!.color):builds[index-8]!(node,base,extraFurniture[index-8]!.color)
 if(themed<0)batch(base)
 motion.set(node,{pose,phase:0})
 pose(0,0,0)
 return node
}
export function animateAppliance(model:T.Group,index:number,active:boolean,t:number,dt:number){
 const state=motion.get(model)
 if(!state||index<8)return
 const step=Math.max(0,Math.min(dt,.1))
 state.phase=T.MathUtils.clamp(state.phase+(active?1:-1)*step*2.89,0,1)
 state.pose(T.MathUtils.smoothstep(state.phase,0,1),t,step)
}
