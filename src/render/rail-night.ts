import {galaxyHeight} from '../world/rail-profile.ts'
import * as T from 'three'
import {rails,wheelContact} from './lunar-train.ts'
import {group,shape,batch} from './toys.ts'
import {carve} from './carvings.ts'

export function nightRoute(root:T.Group){
 const stage=group(root)
 const deck=rails(stage,420,x=>galaxyHeight(x+59))
 deck.position.set(59,7+wheelContact,0)
 const stars=new T.BufferGeometry(),xyz:number[]=[]
 let seed=316
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 for(let i=0;i<2400;i++)xyz.push(rand()*248-65,rand()*117-52,-7-rand()*115)
 stars.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 stage.add(new T.Points(stars,new T.PointsMaterial({color:0xfff3ce,size:.27,transparent:true,opacity:.96})))
 const rocks=group(stage),stone=new T.DodecahedronGeometry(1,1)
 for(let j=0;j<54;j++){
  const w=rand()*1.78+.26
  shape(rocks,stone,j%2?0x655f8d:0x8d83ad,rand()*174-28,rand()*25-9,-10-rand()*29,w*1.14,w*.79,w).rotation.z=rand()*4
 }
 for(let j=0;j<39;j++){
  const s=j%2?-1:1
  carve('spark',rocks,0xffd68a,j*4-16,5.67+galaxyHeight(j*4-16),s*1.13,.079,.11,.106)
 }
 const orb=group(rocks,106,21,-34)
 shape(orb,stone,0xe7d8b3,0,0,0,9,9,9)
 for(let j=0;j<20;j++){
  const x=rand()*12-6,y=rand()*11-5.5,r=.42+rand()*.98
  shape(orb,stone,0xc4abc0,x,y,Math.sqrt(81-x*x-y*y)-.4,r,r,.56)
 }
 batch(rocks)
 return stage
}
