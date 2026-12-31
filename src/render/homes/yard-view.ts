import {islandNow} from '../../island-time.ts'
import {yardBorder} from './yard-border.ts'
import {brazierSlot,burning} from '../../world/homes/hearth.ts'
import {fireFx} from './hearth.ts'
import * as T from 'three'
import {span,rise} from '../../world/harbor/harbor.ts'
import {hasYard,recipes,yardCell,yardLevel} from '../../world/homes/yard.ts'
import {contactShade} from '../sky/daylight.ts'
import {turnYardProp,yardProp} from './yard-props.ts'
import {group} from '../pets/toys.ts'
import {layLoose} from '../../world/build/places.ts'
import {looseSeats} from '../../world/build/lay.ts'
import type {YardBook} from './yard-book.ts'

export function yardView(home:T.Scene,book:YardBook){
 yardBorder(home)
 const root=group(home)
 root.scale.set(1/span,1/rise,1/span)
 const items=new Map<number,{pivot:T.Group,model:T.Group}>()
 function build(owner:number,index:number){
  const pivot=group(root),model=yardProp(recipes[index]!.kind)
  pivot.name='yard-'+owner+'-'+index
  pivot.add(model)
  contactShade(pivot,1.98)()
  return {pivot,model}
 }
 let laid=''
 // Benches still on the old squares can be sat on as well.
 function seats(){
  const benches=[0,1].filter(hasYard).flatMap(owner=>book.get(owner).flatMap((slot,i)=>Array.isArray(slot)&&recipes[i]!.kind==='bench'?[[owner,...slot]]:[])),now=benches.join(' ')
  if(now===laid)return
  laid=now
  layLoose('yard',benches.flatMap(([owner,col,row,turn])=>{const {x,z}=yardCell(owner!,col!,row!);return looseSeats('bench',x,.012+yardLevel(owner!),z,-turn!*90)}))
 }
 function draw(t:number){
  seats()
  for(let owner=0;owner<2;owner++){
   if(!hasYard(owner))continue
   const yard=book.get(owner)
   for(let i=0;i<yard.length;i++){
    const key=owner*recipes.length+i
    const slot=yard[i]
    let node=items.get(key)
    if(!Array.isArray(slot)){
     if(node)node.pivot.visible=false
     continue
    }
    if(!node){node=build(owner,i);items.set(key,node)}
    const {pivot,model}=node
    const {x,z}=yardCell(owner,slot[0],slot[1])
    pivot.position.set(x,.012+yardLevel(owner),z)
    pivot.rotation.y=-slot[2]*Math.PI/2
    pivot.visible=true
    turnYardProp(model,t)
    if(i===brazierSlot)fireFx(model,t,Array.isArray(yard[i])&&burning(book.fire(owner),islandNow()))
   }
  }
 }
 return {draw}
}
