import * as T from 'three'
import {harbor,rise,span} from '../world/harbor.ts'
import {ids,type Region} from '../world/terrain.ts'
import {group,batch,box,oval} from './toys.ts'

export function pier(parent:T.Object3D,id:Region,seed:number){
 const {x,y,start,end}=harbor(id,seed)
 const g=group(parent)
 const port=group(g,x/span,y/rise,start/span)
 port.scale.set(1/span,1/rise,1/span)
 const color=[0x218b86,0xcb4932,0x60c7df,0x478ad9,0x61a23e,0x7057ae,0xe99332,0xb65733][ids.indexOf(id)]!
 const wood=id==='sky'?0xffdea0:id==='ice'?0x9cb6c7:id==='lava'?0x795047:0xb06c3f
 const length=end-start,count=Math.ceil(length/.46),step=length/count
 for(let i=0;i<count;i++){
  box(port,i%3?wood:0xcc945d,0,-.117,(i+.5)*step,3.62,.23,step-.014)
 }
 for(const s of [-1,1]){
  box(port,0x754832,s*1.37,-.31,length/2,.24,.32,length)
  for(let i=0;i<5;i++){
   const z=.29+(length-.58)*i/4
   const low=id==='sky'?-.62:id==='deep'?-11-y:-3.4-y
   box(port,0x754530,s*1.68,(low+.78)/2,z,.27,.78-low,.27)
   box(port,color,s*1.68,.78,z,.36,.2,.36)
   if(i===4)oval(port,0xffed98,s*1.68,1.07,z,.18,.29,.18)
   if(i===2&&s<0){
    box(port,0x673a27,-1.68,1.66,z,.105,3.4,.105)
    box(port,color,-2.32,2.95,z,1.31,.83,.085)
    oval(port,0xfff3ce,-2.3,2.95,z,.23,.23,.07)
   }
   if(id==='sky')oval(port,0xf5fbff,s*1.41,-.56,z,.87,.53,1.35)
  }
 }
 batch(g)
}
