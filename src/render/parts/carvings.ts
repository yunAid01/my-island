import * as T from 'three'
import {shape} from '../pets/toys.ts'

// Hand-drawn profiles in front view. Reuse one bevelled mesh for every
// instance of a cut. Local extents are [-1,1], including the bevel.
const profiles={
 roseHeart:[0,51,-17,76,-41,89,-67,86,-90,66,-99,34,-92,3,-71,-29,0,-99,71,-29,92,3,99,34,90,66,67,86,41,89,17,76],
 head:[-95,-42,-100,17,-78,76,-29,87,-5,100,2,85,48,93,83,65,100,10,93,-45,52,-89,-34,-100],
 coat:[-95,-87,-68,41,-43,85,-10,73,21,91,63,66,72,14,100,-76,38,-100,4,-82,-17,-94],
 chest:[-100,47,-51,92,-10,77,23,95,84,68,100,15,67,-53,22,-100,0,-75,-24,-91,-87,-39],
 paw:[-96,-70,-84,49,-53,94,33,100,78,57,82,0,100,-27,98,-84,54,-100,-47,-100],
 ear:[-73,-97,-94,-19,-72,26,-13,98,9,87,32,56,70,44,94,-7,89,-64,38,-100],
 crest:[-97,-95,-60,-34,-80,3,-28,0,6,91,26,43,73,17,44,-15,99,-77,41,-97],
 leaf:[-97,-46,-51,48,-8,37,73,92,96,27,71,-11,93,-30,17,-86,-47,-99],
 tail:[-97,-97,-48,-26,-69,12,-39,70,31,99,88,68,70,27,99,13,47,-21,56,-45,-9,-41,-40,-95],
 pin:[-80,-95,-63,53,-13,98,61,79,82,29,28,-71,-19,-98],
 eye:[-76,-80,-95,80,12,99,83,83,81,-49,41,-91,-22,-92],
 spark:[-94,3,-27,31,6,99,33,28,99,4,26,-32,-1,-100,-26,-29],
 beak:[-99,53,-45,91,52,86,98,30,21,-95,-11,-98],
 streak:[-100,-20,-73,58,53,91,100,37,69,-54,-57,-89],
 cap:[-100,-62,-83,7,-44,65,13,96,66,59,89,-17,99,-69,53,-83,9,-65,-36,-91],
 wing:[-95,-53,-59,35,4,72,98,91,77,19,46,16,53,-17,17,-37,2,-77,-32,-57,-54,-93],
 shell:[-99,-47,-81,24,-93,57,-41,52,-18,96,23,74,68,86,91,21,78,-9,98,-36,47,-91,-42,-86],
 flame:[-92,-71,-88,2,-47,-21,-51,28,-13,92,11,4,48,-31,71,19,99,-63,57,-98,-38,-93],
}
export type Cut=keyof typeof profiles
const cache=new Map<Cut,T.BufferGeometry>()
export function carving(kind:Cut){
 const existing=cache.get(kind)
 if(existing)return existing
 const drawing=new T.Shape(),points=profiles[kind]
 drawing.moveTo(points[0]!/100,points[1]!/100)
 for(let i=2;i<points.length;i+=2)drawing.lineTo(points[i]!/100,points[i+1]!/100)
 drawing.closePath()
 const bevel=(kind==='head'||kind==='shell'||kind==='coat') ? .14 : .068
 const geometry=new T.ExtrudeGeometry(drawing,{
  depth:1.11,bevelEnabled:true,bevelThickness:.34,bevelSize:bevel,bevelSegments:2,
 })
 geometry.name=kind
 geometry.center()
 const size=geometry.boundingBox!.getSize(new T.Vector3())
 geometry.scale(2/size.x,2/size.y,2/size.z)
 cache.set(kind,geometry)
 return geometry
}
export function carve(kind:Cut,parent:T.Object3D,c:number,x:number,y:number,z:number,w:number,h=w,d=w){
 return shape(parent,carving(kind),c,x,y,z,w,h,d)
}
