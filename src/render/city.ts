import * as T from 'three'
import {batch,box,group,shape} from './toys.ts'
import {span,rise} from '../world/harbor.ts'
import {station,canBoardCity} from '../world/city.ts'
import {stationWorksite} from './station-worksite.ts'
import {commuterTerminal} from './station-terminal.ts'

const cream=0xffeed6,wood=0xa76a48,roof=0xb85b43,teal=0x367f82,ink=0x35495c,trim=0xe9f1f2
function sign(parent:T.Object3D,text:string,x:number,y:number,z:number,w=3){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128
 const ctx=canvas.getContext('2d')!;ctx.fillStyle='#fff4d7';ctx.fillRect(0,0,512,128)
 ctx.fillStyle='#334b55';ctx.font='bold 62px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,65,480)
 const material=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),side:T.DoubleSide})
 const mesh=new T.Mesh(new T.PlaneGeometry(w,w/4),material)
 mesh.position.set(x,y,z);parent.add(mesh)
}
function track(p:T.Object3D,z:number,length:number){
 for(let x=-length/2+.5;x<length/2;x+=.85)box(p,0x80625a,x,.09,z,.25,.12,1.7)
 for(const d of [-.65,.65])box(p,0xa1aeb8,0,.145,z+d,length,.13,.085)
}
function train(p:T.Object3D,x:number,z:number,color:number,modern:boolean){
 const root=group(p,x,.32,z),g=group(root)
 const wheelModel=new T.CylinderGeometry(.29,.29,.15,12)
 for(let car=0;car<(modern?3:2);car++){
  const u=-car*4.6
  box(g,color,u,.91,0,4.25,1.65,1.55)
  box(g,cream,u,1.7,0,4.1,.24,1.62)
  for(const side of [-1,1]){
   for(let k=-1;k<=1;k++)box(g,0x456475,u+k*1.05,1.17,side*.78,.74,.6,.05)
   box(g,0xffda9d,u,.49,side*.788,4.1,.12,.04)
   for(const wheel of [-1.32,1.32])shape(g,wheelModel,ink,u+wheel,.14,side*.64).rotation.x=Math.PI/2
  }
  box(g,0x4a6676,u+2.17,1.16,0,.09,.69,1.13)
  for(const s of [-1,1])box(g,0xffe4a7,u+2.22,.59,s*.48,.10,.21,.24)
 }
 batch(g,true);return root
}
export function countryStation(home:T.Scene){
 const site=group(home,station.x/span,0,station.z/span)
 site.scale.set(1/span,1/rise,1/span)
 site.name='country-train-terminal'
 if(!canBoardCity()){
  stationWorksite(site)
  sign(site,'꾸익역 · 공사 중',0,1.65,2.87,3.2)
  sign(site,'열차 운행 중단',0,2.42,.65,2.7)
  return site
 }
 commuterTerminal(site)
 const rails=group(site);track(rails,-2.72,7.2);batch(rails,true)
 sign(site,'꾸익역',0,2.76,2.43,2.65)
 sign(site,'미래도시행',0,2.17,1.03,1.65)
 const local=train(site,1.64,-2.58,teal,false);local.scale.setScalar(.65)
 return site
}
