import * as T from 'three'
import {ids,names,type Region} from '../world/terrain.ts'
import {flutter} from '../world/view.ts'
import {box,group,oval} from './toys.ts'

function cloth(id:Region,color:number){
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=288
 const c=canvas.getContext('2d')!
 c.fillStyle='#fff5dc';c.fillRect(0,0,768,288)
 c.fillStyle='#'+color.toString(16).padStart(6,'0')
 c.fillRect(0,0,768,26);c.fillRect(0,262,768,26)
 c.fillRect(0,0,30,288);c.fillRect(728,0,40,288)
 c.strokeStyle='#da9640';c.lineWidth=4;c.setLineDash([11,8])
 c.strokeRect(43,38,672,212)
 c.fillStyle='#203950';c.textBaseline='middle';c.textAlign='center'
 c.font='900 148px "Malgun Gothic","Apple SD Gothic Neo",sans-serif'
 c.fillText(names[ids.indexOf(id)]!,378,153,615)
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace
 return texture
}

export function islandBanner(base:T.Group,id:Region,length:number,color:number){
 const mast=group(base,-1.71,0,length-2.58)
 box(mast,0x365368,0,2.27,0,.121,4.55,.121)
 for(const y of [.36,2.44,4.08])box(mast,0xf6bc58,0,y,0,.2,.14,.2)
 oval(mast,0xffbd54,0,4.56,0,.148)
 const geo=new T.PlaneGeometry(4.62,1.82,28,7)
 const map=typeof document==='undefined'?null:cloth(id,color)
 const material=new T.MeshBasicMaterial({map,side:T.DoubleSide})
 material.addEventListener('dispose',()=>map?.dispose())
 const flag=new T.Mesh(geo,material)
 flag.name=names[ids.indexOf(id)]!
 const pivot=group(mast,0,3.25,0)
 pivot.rotation.y=.23
 pivot.add(flag)
 flag.position.x=-2.31
 const xy=geo.getAttribute('position'),uv=geo.getAttribute('uv')
 flag.frustumCulled=false
 return (t:number)=>{
  for(let i=0;i<xy.count;i++){
   const v=uv.getY(i),u=1-uv.getX(i)
   const wave=flutter(id,u,v,t)
   xy.setY(i,(v-.5)*1.82+wave.rise)
   xy.setZ(i,wave.depth)
  }
  xy.needsUpdate=true
 }
}
