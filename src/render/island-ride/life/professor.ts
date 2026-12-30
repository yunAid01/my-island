import * as T from 'three'
import {joiner} from '../../parts/house-kit.ts'
import {neighborModel} from '../../residents/visual/neighbor-model.ts'

const tweed=0x8a6a4a,cream=0xfff4da,wine=0xa83f4a,gold=0xd9a441
const ring=(k:ReturnType<typeof joiner>,x:number,y:number,z:number,r:number,ry:number)=>{
 const g=new T.TorusGeometry(r,.017,8,26);k.put(g,gold,x,y,z,{ry});g.dispose()
}
/** 박학다 교수: a character made up for this island. Silver hair, round glasses, a tweed vest and a book that never closes. */
export function professorModel(parent:T.Object3D){
 const rig=neighborModel(parent,{slot:0,id:'professor',name:'박학다 교수',bio:'단국섬의 모든 과목을 가르치는 교수님',hair:'short',hairColor:0xd9dbe2,top:tweed,bottom:0x4d4a58,outfit:'pants',face:'smile',prop:'none',lines:[]})
 const face=joiner(921);for(const s of [-1,1]){ring(face,s*.245,.02,.545,.148,s*.27);face.tube(gold,.012,[[s*.385,.03,.5],[s*.55,.03,.36],[s*.655,.01,.08]])}
 face.tube(gold,.014,[[-.1,.035,.578],[0,.06,.592],[.1,.035,.578]])
 for(const s of [-1,1]){face.ball(0xe6e7ec,s*.085,-.245,.52,.1,.04,.045,{rz:-s*.28});face.ball(0xe6e7ec,s*.25,.25,.515,.1,.026,.03,{rz:s*.2})}
 rig.head.add(face.bake('professor-face'))
 const chest=joiner(922);chest.cone(wine,0,.6,.268,.06,.24,{rx:Math.PI-.06});chest.box(wine,0,.735,.255,.08,.06,.05);for(const s of [-1,1])chest.box(cream,s*.1,.77,.225,.13,.05,.05,{rz:s*.5});chest.ball(gold,.17,.6,.235,.03,.03,.02)
 rig.body.add(chest.bake('professor-tie'))
 const book=joiner(923);book.box(0x3f7f6f,0,-.03,.05,.3,.03,.36);book.box(cream,0,.005,.05,.27,.05,.33);book.box(0x3f7f6f,0,.04,.05,.3,.03,.36);book.box(gold,0,.058,.05,.16,.008,.05)
 const held=book.bake('professor-book');held.rotation.set(1.2,0,0);rig.leftHand.add(held)
 return rig
}
