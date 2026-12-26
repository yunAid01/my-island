import * as T from 'three'
import {batch,box,group,shape} from './toys.ts'

const plaster=0xffe8cb,red=0xb96856,redShade=0x92483f,blue=0x496f78,
 glass=0x96c3c6,ink=0x404f55,frame=0xf9eddb,stone=0xc7b7a2
// Original compact commuter terminal. All upright props are inside the station
// collision footprint; only the flush forecourt extends into the public approach.
export function commuterTerminal(site:T.Object3D){
 const g=group(site)
 box(g,stone,0,.045,0,8.45,.09,7.1)
 box(g,0xe7ddce,0,.11,1.92,8.2,.11,2.8)
 // Low rendered building, sheltered platforms and a softly pitched red roof.
 box(g,plaster,0,1.35,-.81,6.55,2.5,2.95)
 box(g,0xb69e87,0,.21,-.78,6.72,.24,3.06)
 for(const side of [-1,1]){
  box(g,red,0,2.79,-.8+side*.86,7.12,.2,1.94).rotation.x=side*.3
  box(g,redShade,0,2.66,-.8+side*1.52,7.14,.17,.13)
  for(let i=-8;i<=8;i++)box(g,redShade,i*.41,2.87,-.8+side*.86,.041,.04,1.78).rotation.x=side*.3
  box(g,frame,side*3.22,1.39,.69,.18,2.53,.17)
  // Tall glazed bays with structural mullions and warm transoms.
  for(const x of [side*1.88,side*2.72]){
   box(g,blue,x,1.4,.695,.73,1.84,.075)
   box(g,glass,x,1.49,.747,.58,1.6,.035)
   box(g,frame,x,1.45,.775,.06,1.77,.024)
   box(g,frame,x,2.05,.775,.64,.055,.024)
   box(g,0xe0e5ce,x,.52,.78,.68,.085,.07)
  }
  // Sheltered waiting bench, timetable, and lit canopy column.
  box(g,ink,side*2.82,.29,1.48,.18,.58,.18)
  box(g,0xa16b46,side*2.82,.52,1.48,1.27,.13,.48)
  box(g,0xa16b46,side*2.82,.77,1.28,1.27,.36,.1)
  box(g,ink,side*3.26,1.27,2.08,.14,2.45,.14)
  box(g,0xeae2cc,side*3.26,.13,2.08,.27,.24,.27)
  box(g,0xffe8ad,side*2.18,2.36,1.5,1.02,.065,.26)
  box(g,blue,side*2.98,1.47,.62,.4,.7,.06)
  for(let i=0;i<4;i++)box(g,0xe5f1df,side*2.98,1.65-i*.1,.658,.29,.035,.02)
 }
 box(g,redShade,0,3.1,-.8,7.16,.12,.16)
 // Central glazed gate vestibule, the visual stop for the existing interact action.
 box(g,ink,0,1.22,.69,1.99,2.22,.12)
 for(const side of [-1,1]){
  box(g,glass,side*.48,1.28,.778,.86,1.94,.045)
  box(g,frame,side*.48,1.78,.815,.84,.075,.03)
  box(g,ink,side*.17,1.13,.824,.045,.23,.045)
  box(g,0x788f88,side*1.36,.51,1.31,.43,1,.55)
  box(g,0xffb65e,side*1.36,1.035,1.31,.21,.07,.21)
 }
 // A long station canopy contrasts against the softer terracotta roof.
 box(g,0x668b88,0,2.48,1.45,7.12,.16,1.95)
 box(g,ink,0,2.43,2.39,7.12,.13,.09)
 for(let x=-2.8;x<=2.8;x+=1.4)box(g,frame,x,2.37,1.42,.055,.08,1.73)
 // Flush yellow tactile paving leaves the boarding approach unobstructed.
 for(let x=-3.05;x<=3.05;x+=.29)box(g,0xdca44e,x,.21,2.63,.2,.025,.36)
 // A small waiting-area clock, kept original and readable at gameplay scale.
 const disk=new T.CylinderGeometry(.31,.31,.045,20)
 shape(g,disk,frame,0,2.28,.79).rotation.x=Math.PI/2
 box(g,ink,0,2.35,.83,.045,.18,.023).rotation.z=-.4
 box(g,ink,0,2.28,.84,.2,.035,.023).rotation.z=.9
 batch(g,true)
 return g
}