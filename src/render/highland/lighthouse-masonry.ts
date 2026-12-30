import * as T from 'three'
import type {Joiner} from '../parts/house-kit.ts'
import {lathe} from '../grand-station/kit.ts'

// Slightly staggered dressed red masonry, not a repeated brick decal.
// The backing is recessed, faces end before the original 4m envelope, and
// bevels catch the sun consistently from the spiral and the low shoreline.
export function lighthouseShaft(k:Joiner){
 const radius=(y:number)=>4-.08*y/10
 lathe(k,0xb3483d,0,-.1,0,[[3.95,0],[3.93,3],[3.87,10]],56)
 const levels=16,around=24,positions:number[]=[],indices:number[]=[],colors:number[]=[]
 for(let j=0;j<levels;j++){
  const bottom=j*9.82/levels-.1,top=(j+1)*9.82/levels-.1
  for(let i=0;i<around;i++){
   const a=(i+(j%2)*.5)*Math.PI*2/around,b=a+Math.PI*2/around
   const color=new T.Color(0xd34437).multiplyScalar(.92+.12*(.5+.5*Math.sin(i*12.71+j*8.42)))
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
