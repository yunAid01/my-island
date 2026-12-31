import * as T from 'three'
import type {Joiner} from '../parts/house-kit.ts'
import {lathe} from '../grand-station/kit.ts'

// Slightly staggered dressed red masonry, not a repeated brick decal.
// The backing is recessed, faces end before the original 4m envelope, and
// bevels catch the sun consistently from the spiral and the low shoreline.
type Shaft={foot:number,top:number,tall:number,levels:number,around:number,tone:(level:number)=>number,joint:(level:number)=>number}
const upper:Shaft={foot:4,top:3.92,tall:10,levels:16,around:24,tone:()=>0xd34437,joint:()=>0xb3483d}
export function lighthouseShaft(k:Joiner,{foot,top:head,tall,levels,around,tone,joint}:Shaft=upper){
 const radius=(y:number)=>foot-(foot-head)*y/tall,course=(tall-.18)/levels
 for(let j=0;j<levels;j++)if(!j||joint(j)!==joint(j-1)){
  let end=j;while(end<levels&&joint(end)===joint(j))end++
  const from=j*course-.1,to=end===levels?tall-.1:end*course-.1;lathe(k,joint(j),0,from,0,[[radius(from)-.05,0],[radius(to)-.05,to-from]],56)
 }
 const positions:number[]=[],indices:number[]=[],colors:number[]=[]
 for(let j=0;j<levels;j++){
  const bottom=j*course-.1,top=(j+1)*course-.1
  for(let i=0;i<around;i++){
   const a=(i+(j%2)*.5)*Math.PI*2/around,b=a+Math.PI*2/around
   const color=new T.Color(tone(j)).multiplyScalar(.92+.12*(.5+.5*Math.sin(i*12.71+j*8.42)))
   const first=positions.length/3
   for(const [y,inset] of [[bottom+.015,.032],[bottom+.07,.003],[top-.07,.003],[top-.015,.032]] as const){
    for(let c=0;c<3;c++){
     const turn=a+.005+(b-a-.01)*c/2,r=radius(y)-inset
     positions.push(r*Math.sin(turn),y,r*Math.cos(turn))
     color.toArray(colors,colors.length)
    }
   }
   for(let row=0;row<3;row++)for(let c=0;c<2;c++){
    const p=first+row*3+c;indices.push(p,p+1,p+3,p+1,p+4,p+3)
   }
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(indices)
 geo.computeVertexNormals();k.paintOwn(geo,colors);geo.dispose()
}
