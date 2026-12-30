import {drawFlag,flagSize} from './island-flags.ts'
import * as T from 'three'
import {ids,names,type Region} from '../../world/land/terrain.ts'
import {flutter} from '../../world/land/view.ts'
import {duskLevel} from '../parts/window-glow.ts'
import {box,group,oval} from '../pets/toys.ts'

function cloth(id:Region){
 const canvas=document.createElement('canvas')
 ;[canvas.width,canvas.height]=flagSize
 drawFlag(canvas.getContext('2d')!,id)
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace
 return texture
}

export function islandBanner(base:T.Group,id:Region,length:number){
 const home=id==='home'
 // At home the flag flies landward of the lighthouse causeway, not across it.
 const mast=group(base,-1.71,0,length-(home?10.7:2.58))
 box(mast,0x365368,0,2.27,0,.121,4.55,.121)
 for(const y of [.36,1.55,4.33])box(mast,0xf6bc58,0,y,0,.2,.14,.2)
 oval(mast,0xffbd54,0,4.56,0,.148)
 const width=2.62,height=2.97
 const geo=new T.PlaneGeometry(width,height,28,18)
 const map=typeof document==='undefined'?null:cloth(id)
 const material=new T.MeshBasicMaterial({map,side:T.DoubleSide})
 material.addEventListener('dispose',()=>map?.dispose())
 const flag=new T.Mesh(geo,material)
 flag.name=names[ids.indexOf(id)]!
 const pivot=group(mast,0,2.95,0)
 pivot.rotation.y=.23
 pivot.add(flag)
 flag.position.x=-width/2
 const xy=geo.getAttribute('position'),uv=geo.getAttribute('uv')
 flag.frustumCulled=false
 return (t:number)=>{
  material.color.setScalar(1-.42*duskLevel.value)
  for(let i=0;i<xy.count;i++){
   const v=uv.getY(i),u=1-uv.getX(i)
   const wave=flutter(id,u,v,t)
   xy.setY(i,(v-.5)*height+wave.rise)
   xy.setZ(i,wave.depth)
  }
  xy.needsUpdate=true
 }
}
