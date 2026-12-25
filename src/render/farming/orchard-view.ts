import * as T from 'three'
import {span,rise} from '../../world/harbor.ts'
import {fruitTrees,orchardSites,orchardStart,treeStage,type Orchard} from '../../world/farming/orchard.ts'
import {farmContact} from '../../world/farming/farm-motion.ts'
import {group,shape,oval,box,batch} from '../toys.ts'
import {treeFall} from '../settlement-view.ts'

const bough=new T.CylinderGeometry(.56,1,1,9)
export const orchardDuration=3.3
const crown=new T.IcosahedronGeometry(1,1)
const bed=new T.CylinderGeometry(.91,1,1,14)
const up=new T.Vector3(0,1,0)
type Point=[number,number,number]
function branch(parent:T.Group,start:Point,end:Point,r:number){
 const a=new T.Vector3(...start),b=new T.Vector3(...end)
 const d=b.clone().sub(a)
 const m=shape(parent,bough,0x955030,0,0,0,r,d.length(),r)
 m.position.lerpVectors(a,b,.5)
 m.quaternion.setFromUnitVectors(up,d.normalize())
}

// Apple leaders grow upright, citrus fans out close to the ground and
// peaches fork into a vase with an open centre.
type Crown=[number,number,number,number,number]
const crowns:Crown[][]=[
 [[-.03,3.62,0,1.38,1.35],[-1,2.7,.1,1.03,.99],[.94,2.88,.1,1.19,1],[0,2.9,.81,1,.96]],
 [[-.3,2.9,-.31,1.52,1.04],[-1.14,2.2,.1,1,.86],[1,2.31,-.03,1.28,.95],[0,2.17,.82,1.26,.77]],
 [[-1.13,3.8,-.09,.93,1.12],[.94,3.48,-.26,1.24,1.27],[-.9,2.91,.57,1.12,.77],[.66,2.72,.83,.98,.84]]
]
const colors=[[0x87be40,0x579c3c],[0x51a95a,0x34834e],[0xb1c750,0x79ae50]]
function sapling(kind:number){
 const trunk=new T.Group(),fruit=new T.Group()
 const height=kind===1?1.37:1.93
 branch(trunk,[0,0,0],[.12,height,0],.43)
 for(let i=0;i<5;i++){
  const a=i*Math.PI*2/5
  branch(trunk,[0,.49,0],[.74*Math.cos(a),.02,.74*Math.sin(a)],.25)
 }
 for(const [i,[x,y,z,w,h]] of crowns[kind]!.entries()){
  const joint:Point=[x*.76,y*.74,z*.76]
  branch(trunk,[.09,height*.61,0],joint,.21)
  branch(trunk,joint,[x,y,z],.14)
  shape(trunk,crown,colors[kind]![i%2]!,x,y,z,w,h,w*.91).rotation.y=i*1.3
  for(const sign of [-1,1]){
   const side=i%2?-1:1
   const leaf=shape(trunk,crown,colors[kind]![1-i%2]!,x+side*w*(.27+sign*.13),y+h*(.68-sign*.13),z+w*.57,w*.19,h*.095,w*.08)
   leaf.rotation.set(-.44,side*.3,side*.68)
  }
  if(kind===2){
   const bud=group(trunk,x,y+h*.5,z+w*.78)
   for(let k=0;k<5;k++){
    const a=k*2*Math.PI/5
    shape(bud,crown,0xffd3d5,Math.cos(a)*.11,Math.sin(a)*.11,0,.094,.094,.082)
   }
   shape(bud,crown,0xffbf40,0,0,.054,.08,.08,.06)
  }
  for(let j=0;j<2;j++){
   const a=(x<0?-1:1)*(j?.19:1.27)
   const at=group(fruit,x+w*.94*Math.sin(a),y+h*(j?.21:-.28),z+w*.83*Math.cos(a))
   if(kind===1)oval(at,0xff9719,0,0,0,.258,.207,.258)
   else{
    for(const sign of [-1,1]){
     const cheek=kind===2?0xff9778:0xe7392d
     oval(at,cheek,sign*.095,0,0,.196,kind===2?.292:.245,.25).rotation.z=sign*(kind===2?.24:-.18)
    }
   }
   shape(at,bough,0x74401d,.018,.258,0,.037,.208,.037).rotation.z=-.25
   shape(at,crown,0x2a7931,-.101,.319,0,.18,.069,.091).rotation.z=-.46
  }
 }
 batch(trunk)
 batch(fruit)
 return {trunk,fruit}
}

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
  const templates=new Map<number,ReturnType<typeof sapling>>()
  const slots=orchardSites.map(([x,z])=>group(root,x,0,z))
  const fall=treeFall(root,slots,true)
  const cut=slots.map(()=>0)
  const trees=new Map<number,{kind:number,trunk:T.Group,fruit:T.Group}>()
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
     if(!templates.has(tree.kind))templates.set(tree.kind,sapling(tree.kind))
     const src=templates.get(tree.kind)!
     model={kind:tree.kind,trunk:src.trunk.clone(),fruit:src.fruit.clone()}
     model.fruit.name='fruit-'+i
     slot.clear().add(model.trunk,model.fruit)
     trees.set(i,model)
    }
    const state=treeStage(tree,now)
    const waiting=active===i&&dt<farmContact
    const growth=1-(tree.grown-now)/(fruitTrees[tree.kind]!.minutes*60000)
    slot.scale.setScalar(state==='sprout'?.18+.82*T.MathUtils.smoothstep(growth,0,1):1)
    model.trunk.visible=!(waiting&&job==='plant')
    model.fruit.visible=state==='ripe'||(waiting&&job==='harvest')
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
