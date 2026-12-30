import * as T from 'three'
import {group} from '../pets/toys.ts'
import {span,rise} from '../../world/harbor/harbor.ts'
import {station,canBoardCity} from '../../world/city/city.ts'
import {highlandLevel} from '../../world/homestead/highland.ts'
import {stationWorksite} from '../plaza/station-worksite.ts'

function sign(parent:T.Object3D,text:string,x:number,y:number,z:number,w=3){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128
 const ctx=canvas.getContext('2d')!;ctx.fillStyle='#fff4d7';ctx.fillRect(0,0,512,128)
 ctx.fillStyle='#334b55';ctx.font='bold 62px Jua,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,65,480)
 const material=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),side:T.DoubleSide})
 const mesh=new T.Mesh(new T.PlaneGeometry(w,w/4),material)
 mesh.position.set(x,y,z);parent.add(mesh)
}
// While it is open the terminal is built later, with the town (grand-station).
export function countryStation(home:T.Scene){
 if(canBoardCity())return
 const site=group(home,station.x/span,highlandLevel/rise,station.z/span)
 site.scale.set(1/span,1/rise,1/span)
 site.name='country-train-terminal'
 stationWorksite(site)
 sign(site,'꾸익역 · 공사 중',0,1.65,2.87,3.2)
 sign(site,'열차 운행 중단',0,2.42,.65,2.7)
}
