import * as T from 'three'
import {plush} from './idle-life.ts'
import {textured} from '../parts/material-grain.ts'
import {drawFolkFace,type FolkFace} from './island-folk-faces.ts'
import {skin} from './folk-spec.ts'

export const cloth=plush(textured(new T.MeshStandardMaterial({name:'Folk wool',vertexColors:true,roughness:.9}),'cloth'),'cloth')
export const hairFinish=plush(textured(new T.MeshStandardMaterial({name:'Folk hair',vertexColors:true,roughness:.6}),'hair'),'locks')
export const trim=plush(new T.MeshStandardMaterial({name:'Folk trim',vertexColors:true,roughness:.5,metalness:.05}),'cloth')
export const tint=(c:number,l:number)=>new T.Color(c).lerp(new T.Color(l<0?0:0xffffff),Math.abs(l)).getHex()

const faces=new Map<string,T.MeshStandardMaterial>()
export function faceMaterial(face:FolkFace,blink:boolean,talk:boolean){
 const key=face+(blink?'-b':'')+(talk?'-t':'')
 const hit=faces.get(key)
 if(hit)return hit
 let mat:T.MeshStandardMaterial
 if(typeof document==='undefined')mat=new T.MeshStandardMaterial({color:skin,roughness:.9})
 else{
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const pen=canvas.getContext('2d')!
  pen.fillStyle='#ffe6c7';pen.fillRect(0,0,512,512)
  pen.translate(256,256)
  drawFolkFace(pen,face,blink,talk)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  mat=new T.MeshStandardMaterial({map,roughness:.91})
 }
 faces.set(key,plush(mat,'cloth'))
 return mat
}

// A face is 1.4 MB on the graphics card, three times over with its blink and its
// speech. Kept as drawings only: whoever is still there gets theirs back at the next draw.
export function restFaces(){for(const m of faces.values())m.map?.dispose()}
