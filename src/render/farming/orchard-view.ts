import * as T from 'three'
import {span,rise} from '../../world/harbor/harbor.ts'
import {fruitTrees,orchardSites,orchardStart,treeStage,type Orchard} from '../../world/farming/orchard.ts'
import {farmContact} from '../../world/farming/farm-motion.ts'
import {group,shape,oval,box,batch} from '../pets/toys.ts'
import {treeFall} from '../homes/settlement-view.ts'

import {fruitTree} from '../trees/fruits.ts'
import {treePaint} from './tree-finish.ts'

export const orchardDuration=3.3
const bed=new T.CylinderGeometry(.91,1,1,14)

function soil(root:T.Group){
 const south=group(root),north=group(root)
 north.name='north-orchard'
 for(const [i,[x,z]] of orchardSites.entries()){
  const earth=group(i<orchardStart?south:north,x,0,z)
  shape(earth,bed,0xca8648,0,.03,0,1.21,.095,1.15)
  shape(earth,bed,0x90512c,0,.079,0,.99,.079,.96)
  const sign=group(earth,-1.16,0,.94)
  box(sign,0x935632,0,.4,0,.104,.8,.125)
  const digits=String(i+1)
  box(sign,0xffe6a3,0,.8,.092,digits.length===1?.59:.89,.625,.12)
  for(let j=0;j<digits.length;j++){
   const marks=['012456','25','02346','02356','1235','01356','013456','025','0123456','012356'][Number(digits[j])]!
   const center=digits.length===1?0:j?.178:-.178
   for(const n of [0,1,2,3,4,5,6]){
    if(!marks.includes(String(n)))continue
    const horizontal=n%3===0
    box(sign,0x774126,center+(horizontal?0:n%3===1?-.116:.116),.8+(horizontal?3-n:n<3?1.5:-1.5)*.067,.161,
     horizontal?.286:.06,horizontal?.056:.211,.029)
   }
  }
  if(i>=orchardStart)batch(earth)
 }
 batch(south)
 const work=group(root,-32,0,-1.36)
 work.name='orchard-worksite'
 const barriers=group(work)
 for(const side of [-1,1]){
  const rail=group(barriers,side*3.54,0,0)
  for(const x of [-1.68,1.68]){
   box(rail,0x7c4f35,x,.58,0,.17,1.2,.2)
   box(rail,0x9b683d,x,.08,0,.35,.14,.82)
   oval(rail,0xff9622,x,1.27,0,.13,.18,.13)
  }
  box(rail,0xffcf47,0,.85,.115,3.88,.43,.094)
  for(let k=-4;k<=4;k++)box(rail,0x71462c,k*.415,.85,.169,.16,.42,.025).rotation.z=-.43
 }
 batch(barriers)
 const fill=box(work,0x6cce65,0,1.5,0,1,.16,.09)
 box(work,0x693f2d,0,1.5,-.084,3.19,.29,.15)
 return (expanded:boolean,elapsed:number|undefined)=>{
  work.visible=elapsed!==undefined
  if(elapsed!==undefined){
   fill.scale.x=3*T.MathUtils.clamp(elapsed/orchardDuration,.01,1)
   fill.position.x=fill.scale.x/2-1.5
  }
  for(const [i,patch] of north.children.entries()){
   const t=elapsed===undefined?1:T.MathUtils.smoothstep(elapsed-i*.45,.12,.81)
   patch.visible=expanded&&t>0
   patch.scale.set(t,t*t,t)
  }
 }
}

export function orchardView(home:T.Scene){
 const root=group(home)
 root.name='my-orchard'
 root.scale.set(1/span,1/rise,1/span)
 root.visible=false
 const create=()=>{
  const open=soil(root)
  const slots=orchardSites.map(([x,z])=>group(root,x,0,z))
  const fall=treeFall(root,slots,true)
  const cut=slots.map(()=>0)
  const trees=new Map<number,{kind:number,tree:T.Mesh}>()
  return (record:Orchard,now:number,active:number,job:string,dt:number)=>{
   open(record.trees.length>orchardStart,job==='orchard'?dt:undefined)
   for(const [i,slot] of slots.entries()){
    const tree=record.trees[i]
    cut[i]=tree?.felled?tree.grown:0
    let model=trees.get(i)
    if(!tree){
     if(model){slot.clear();trees.delete(i)}
     continue
    }
    if(!model||model.kind!==tree.kind){
     model={kind:tree.kind,tree:new T.Mesh(fruitTree(tree.kind).bare,treePaint)}
     model.tree.name='orchard-tree-'+i;model.tree.castShadow=model.tree.receiveShadow=true
     slot.clear().add(model.tree)
     trees.set(i,model)
    }
    const state=treeStage(tree,now)
    const waiting=active===i&&dt<farmContact
    const growth=1-(tree.grown-now)/(fruitTrees[tree.kind]!.minutes*60000)
    slot.scale.setScalar(state==='sprout'?.18+.82*T.MathUtils.smoothstep(growth,0,1):1)
    model.tree.visible=!(waiting&&job==='plant')
    const {full,bare}=fruitTree(tree.kind)
    model.tree.geometry=state==='ripe'||(waiting&&job==='harvest')?full:bare
   }
   fall(cut,job,active,dt,now)
  }
 }
 let render:ReturnType<typeof create>|undefined
 return (record:Orchard|undefined,now:number,active=-1,job='',dt=0)=>{
  root.visible=!!record
  if(!record)return
  render??=create()
  render(record,now,active,job,dt)
 }
}
