import * as T from 'three'
import {teaTable,teaSeats} from '../../../world/residents/life/resident-life.ts'
import {ground} from '../../../world/travel/journey.ts'
import {group,box,shape,batch} from '../../pets/toys.ts'
export function socialTable(scene:T.Scene){
 const root=group(scene)
 root.name='residents-tea-garden'
 const wood=0x9f724f,cream=0xfde6bd,green=0x579a88,table=group(root,teaTable.x,ground('home',0,teaTable.x,teaTable.z)??0,teaTable.z)
 const disc=new T.CylinderGeometry(1,1,1,16)
 shape(table,disc,wood,0,.62,0,.84,.1,.84)
 shape(table,disc,cream,0,.677,0,.79,.035,.79)
 for(const x of [-.38,.38])for(const z of [-.38,.38])box(table,wood,x,.31,z,.13,.6,.13)
 for(const [i,s] of teaSeats.entries()){
  const stool=group(root,s.x,ground('home',0,s.x,s.z)??0,s.z)
  shape(stool,disc,green,0,.17,0,.4,.09,.4)
  for(const x of [-.23,.23])for(const z of [-.23,.23])box(stool,wood,x,.08,z,.07,.16,.07)
  const angle=i*2*Math.PI/3
  const x=.43*Math.sin(angle),z=.43*Math.cos(angle)
  shape(table,disc,cream,x,.72,z,.15,.04,.15)
  shape(table,disc,[0xdd9384,0x6fa9b6,0x9dc271][i]!,x,.79,z,.095,.105,.095)
 }
 shape(table,disc,0xd8ac80,0,.72,0,.23,.045,.23)
 for(let i=0;i<4;i++)shape(table,disc,0xc58b54,Math.cos(i*1.57)*.1,.75,Math.sin(i*1.57)*.1,.08,.045,.08)
 batch(root)
 return root
}
