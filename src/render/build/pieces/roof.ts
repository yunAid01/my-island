import * as T from 'three'
import type {Joiner} from '../../parts/house-kit.ts'
import {painter,vec} from '../../parts/soft-shapes.ts'

// Rows of round-ended tiles about a cone, each row lying over the one below.
// The scallops are cut into one skirt a row, at a sixth of the price of tiles.
const {sin,cos,PI,abs}=Math,parts=4
export function tileCone(k:Joiner,wide:number,low:number,high:number,rows:number,colours:readonly number[]){
 const p=painter(k),ink=new T.Color(),line=(t:number)=>vec(wide*Math.max(0,1-t)**.9,low+(high-low)*t,0)
 for(let j=0;j<rows;j++){
  const a=line(j/rows),b=line(Math.min(1,(j+1.25)/rows)),count=Math.max(7,Math.round(2*PI*a.x/.42)),shift=(j%2)*.5
  const slope=(a.x-b.x)/(b.y-a.y),out=(w:number,lean=0)=>vec(sin(w+lean),slope,cos(w+lean))
  for(let i=0;i<count;i++){
   ink.setHex(colours[(i*3+j*2)%colours.length]!)
   const at=(u:number,t:number,lift:number)=>{const w=(i+shift+u+.5)/count*2*PI,r=a.x+(b.x-a.x)*t+lift+(i%2)*.004;return vec(r*sin(w),a.y+(b.y-a.y)*t,r*cos(w))}
   const w=(u:number)=>(i+shift+u+.5)/count*2*PI
   let before:number[]|undefined
   for(let n=0;n<=parts;n++){
    const u=n/parts-.5,e=.34*(1-Math.sqrt(Math.max(0,1-(abs(u)*2)**2.4))),puff=.045+.02*(1-abs(u)*2),lean=u*.9
    const now=[p.dot(at(u,e,puff-.055),out(w(u)).setY(-.6),ink,.55),p.dot(at(u,e,puff),out(w(u),lean).setY(slope*.6),ink,1.02),p.dot(at(u,1,-.01),out(w(u),lean*.6),ink,.8)]
    if(before)for(const q of [0,1])p.face(before[q]!,now[q]!,now[q+1]!,before[q]!,now[q+1]!,before[q+1]!)
    before=now
   }
  }
 }
 p.done()
}
