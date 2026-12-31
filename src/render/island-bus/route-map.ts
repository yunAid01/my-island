import * as T from 'three'
import {lines} from '../../world/island-bus/lines/plan.ts'
import {stopName} from '../../world/island-bus/lines/stops.ts'

const ink='#6b4a3a',hex=(c:number)=>'#'+c.toString(16).padStart(6,'0')
/** All four lines on one sheet: the number, then every stop on the way out. */
export function routeMap(w:number,h:number){
 const c=document.createElement('canvas');c.width=1500;c.height=Math.round(1500*h/w)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const rows=lines.flatMap(l=>l.routes.map((r,j)=>({l,first:j===0,tall:l.routes.length,names:[l.base,...r.stops,r.end].map(stopName)})))
 const draw=()=>{
  const p=c.getContext('2d')!,round=(x:number,y:number,a:number,b:number,r:number)=>{p.beginPath();p.roundRect(x,y,a,b,r);p.fill()}
  p.fillStyle=ink;p.fillRect(0,0,c.width,c.height);p.fillStyle='#fff6df';round(12,12,c.width-24,c.height-24,20)
  p.textBaseline='middle';const step=(c.height-44)/rows.length
  rows.forEach(({l,first,tall,names},i)=>{
   const y=22+step*(i+.5),colour=hex(l.body),gap=(c.width-420)/4
   if(first){p.fillStyle=colour;round(30,y-step*.44,150,step*(tall-.12),20);p.fillStyle='#4d3426';p.textAlign='center';p.font='54px Jua,sans-serif';p.fillText(l.num,105,y+step*(tall-1)/2,136)}
   const x=(k:number)=>310+gap*k
   p.strokeStyle=colour;p.lineWidth=9;p.beginPath();p.moveTo(180,y-14);p.lineTo(x(names.length-1),y-14);p.stroke()
   names.forEach((name,k)=>{
    p.fillStyle=colour;p.beginPath();p.arc(x(k),y-14,15,0,7);p.fill();p.fillStyle='#fff6df';p.beginPath();p.arc(x(k),y-14,7,0,7);p.fill()
    p.fillStyle=ink;p.font='36px Jua,sans-serif';p.textAlign='center';p.fillText(name,x(k),y+22,gap-8)
   })
  })
  map.needsUpdate=true
 }
 draw();const text=rows.flatMap(r=>r.names).join('')+'0123456789-'
 if(!document.fonts.check('30px Jua',text))void document.fonts.load('30px Jua',text).then(draw,()=>{})
 return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.85,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.14}))
}
