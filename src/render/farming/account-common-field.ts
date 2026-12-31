import {Group,type Scene} from 'three'
import {plotCenters} from '../../world/farming/fields.ts'
import {walkingGround} from '../../world/travel/journey.ts'
import {joinedField,plotSize,dugRows} from './joined-field.ts'
import {bed} from './crops.ts'
import {group,batch} from '../pets/toys.ts'
import type {Settlement} from '../../world/land/settlement.ts'
// Only the four canonical common beds. Private estate plots never appear.
export function accountCommonField(scene:Scene){
 const root=new Group();root.name='account-common-field';scene.add(root)
 const cells=plotCenters.slice(0,4).map(([x,z],i)=>({x,z,y:walkingGround('home',0,x,z)??0,tag:i}))
 const soil=group(root);joinedField(soil,cells,{pitchX:2.5,pitchZ:2.85,width:plotSize,depth:plotSize})
 const plots=cells.map(({x,y,z},i)=>{
  const holder=group(root,x,y,z),furrows=group(holder);furrows.name='account-dug-'+i;dugRows(furrows);batch(furrows);furrows.visible=false
  return {draw:bed(holder,0,0,i),furrows}
 })
 return (view:{plots:Settlement['plots'],phases:number[]}|null,t:number)=>{
  root.visible=!!view
  if(view)plots.forEach(({draw,furrows},i)=>{draw(view.phases[i]!,view.plots[i]!.crop,t);furrows.visible=view.plots[i]!.dug})
 }
}
