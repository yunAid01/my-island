import {islandNow} from '../island-time.ts'
import {yardBorder} from './yard-border.ts'
import {brazierSlot,burning} from '../world/hearth.ts'
import {fireFx} from './hearth.ts'
import * as T from 'three'
import {span,rise} from '../world/harbor.ts'
import {cellSize,hasYard,recipes,yardCell,yardLevel,type Placement} from '../world/yard.ts'
import {contactShade} from './daylight.ts'
import {turnYardProp,yardProp} from './yard-props.ts'
import {group} from './toys.ts'
import type {YardBook} from './yard-book.ts'

export type Draft={owner:number,index:number,cell:Placement}
// Project the same world-space tiles as the walking scene. Reserve room for
// the toolbox before computing the contact points, including on rotation.
export function frameYard(camera:T.OrthographicCamera,owner:number,width:number,height:number,top:number,bottom:number){
 const {x,z}=yardCell(owner,4,1.5),y=yardLevel(owner)
 const available=Math.max(1,bottom-top)
 const px=Math.min(width/17.6,available/10.7)
 const center=(top+bottom)/2+Math.min(2.1*px,available*.21)
 camera.position.set(x,y+29,z+29)
 camera.lookAt(x,y,z)
 Object.assign(camera,{left:-width/(2*px),right:width/(2*px),top:center/px,bottom:(center-height)/px})
 camera.updateProjectionMatrix()
 camera.updateMatrixWorld()
 const w=cellSize*9*px,h=cellSize*4*px*Math.SQRT1_2
 return {left:(width-w)/2,top:center-h/2,width:w,height:h}
}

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
 function draw(t:number,draft?:Draft){
  for(let owner=0;owner<2;owner++){
   if(!hasYard(owner))continue
   const yard=book.get(owner)
   for(let i=0;i<yard.length;i++){
    const key=owner*recipes.length+i,preview=draft?.owner===owner&&draft.index===i
    const slot=preview?draft.cell:yard[i]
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
    model.position.y=preview?.11+.047*Math.sin(t*4):0
    turnYardProp(model,t)
    if(i===brazierSlot)fireFx(model,t,Array.isArray(yard[i])&&burning(book.fire(owner),islandNow()))
   }
  }
 }
 return {draw}
}
