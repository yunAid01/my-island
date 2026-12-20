import {drawFlag} from './island-flags.ts'
import {drawCrest} from './island-crest.ts'
import * as T from 'three'
import {ids,names,type Region} from '../world/terrain.ts'
import {flutter} from '../world/view.ts'
import {box,group,oval} from './toys.ts'

function cloth(id:Region,color:number){
 const canvas=document.createElement('canvas')
 if(id!=='home'){
  canvas.width=900;canvas.height=600
  drawFlag(canvas.getContext('2d')!,id)
 }else{
  canvas.width=600;canvas.height=680
  const c=canvas.getContext('2d')!
  c.fillStyle='#fff5dc';c.fillRect(0,0,600,680)
  c.fillStyle='#'+color.toString(16).padStart(6,'0')
  c.fillRect(0,0,600,24);c.fillRect(0,656,600,24)
  c.fillRect(0,0,24,680);c.fillRect(566,0,34,680)
  c.strokeStyle='#da9640';c.lineWidth=4;c.setLineDash([11,8])
  c.strokeRect(38,38,514,604)
  drawCrest(c,id)
  c.fillStyle='#203950';c.textBaseline='middle';c.textAlign='center'
  c.font='800 52px "Malgun Gothic","Apple SD Gothic Neo",sans-serif'
  c.fillText(names[ids.indexOf(id)]!,295,574,342)
 }
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace
 return texture
}

export function islandBanner(base:T.Group,id:Region,length:number,color:number){
 const mast=group(base,-1.71,0,length-2.58)
 box(mast,0x365368,0,2.27,0,.121,4.55,.121)
 for(const y of [.36,1.55,4.33])box(mast,0xf6bc58,0,y,0,.2,.14,.2)
 oval(mast,0xffbd54,0,4.56,0,.148)
 const home=id==='home'
 const width=home?2.62:3.6,height=home?2.97:2.4
 const geo=new T.PlaneGeometry(width,height,28,18)
 const map=typeof document==='undefined'?null:cloth(id,color)
 const material=new T.MeshBasicMaterial({map,side:T.DoubleSide})
 material.addEventListener('dispose',()=>map?.dispose())
 const flag=new T.Mesh(geo,material)
 flag.name=names[ids.indexOf(id)]!
 const pivot=group(mast,0,home?2.95:3.08,0)
 pivot.rotation.y=.23
 pivot.add(flag)
 flag.position.x=-width/2
 const xy=geo.getAttribute('position'),uv=geo.getAttribute('uv')
 flag.frustumCulled=false
 return (t:number)=>{
  for(let i=0;i<xy.count;i++){
   const v=uv.getY(i),u=1-uv.getX(i)
   const wave=flutter(id,u,v,t)
   xy.setY(i,(v-.5)*height+wave.rise)
   xy.setZ(i,wave.depth)
  }
  xy.needsUpdate=true
 }
}
