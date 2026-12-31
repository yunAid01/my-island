import * as T from 'three'
import {span,rise} from '../../world/harbor/harbor.ts'
import {spanFor} from '../../world/land/scale.ts'
import {peaks} from '../../world/sky/sky.ts'
import type {Slow} from '../../world/slow-work.ts'
import {tileGeometry} from '../draw/draw-savings.ts'
import {mason,type Mason,type P3,PI,sides,sin} from '../sky/landmarks/mason.ts'

// The bridges between the floating islands: pale boards in a gold frame, held up
// by banks of cloud. The boards lie on the very height that walkers stand on.
const boards=[0xfff1d8,0xf6e2c2,0xffe8c8,0xeed7b6],ivory=0xfdf3e2,gold=0xf2bb48,far=spanFor('sky'),half=4.75
const [hx,hz]=[-1,-1]
const height=(h:number,t:number)=>(2.9+(h-2.9)*t+.5*sin(PI*(t-.42)/.42)+.145)*rise
function crossing(k:Mason,x:number,z:number,h:number){
 const dx=(x-hx)*far,dz=(z-hz)*far,long=Math.hypot(dx,dz),t0=.4,t1=.86,n=Math.round(long*(t1-t0)/1.02),y=(t:number)=>height(h,t)
 k.within(hx*far,0,hz*far,{ry:-Math.atan2(dz,dx)},()=>{
  const step=(t1-t0)/n
  for(let i=0;i<n;i++){
   const t=t0+(i+.5)*step,tilt=Math.atan2(y(t+.01)-y(t-.01),.02*long)
   k.block(i%5===2?0xf7c768:k.pick(boards),t*long,y(t)-.2,0,step*long-.05,.2,half*2,{rz:tilt},.05)
  }
  for(const s of sides){
   const line=(up:number,out:number)=>Array.from({length:15},(_,i):P3=>{const t=t0+(t1-t0)*i/14;return [t*long,y(t)+up,s*out]})
   k.as({gloss:.7},()=>k.sweep(gold,line(-.12,half+.08),()=>.15,28,6));k.sweep(ivory,line(-.42,half-.7),()=>.24,28,6)
   const m=Math.round(long*(t1-t0)/3.1)
   for(let i=0;i<=m;i++){
    const t=t0+(t1-t0)*(i+.02)/(m+.04),end=i===0||i===m,tall=end?1.55:1.05,at=[t*long,y(t),s*(half+.02)] as const
    k.lathe(ivory,at[0],at[1]-.16,at[2],[[.2,0],[.2,.2],[.11,.3],[.09,tall*.7],[.16,tall*.86],[.16,tall],[0,tall]],10)
    k.as({gloss:.7,glow:end?.9:.12},()=>k.orb(end?0xfff0ae:gold,at[0],at[1]+tall-.05,at[2],end?.24:.13,10))
    if(i<m){const u=t0+(t1-t0)*(i+1.02)/(m+.04),q=(t+u)/2;k.sweep(gold,[[at[0],y(t)+.82,at[2]],[q*long,y(q)+.52,at[2]],[u*long,y(u)+.82,at[2]]],()=>.045,6,5)}
   }
  }
  // Clouds carry the middle and lie in a bank round both ends.
  for(let i=0;i<16;i++){
   const u=i/15,t=t0+.015+(t1-t0-.03)*u,q=i%2?1:-1,r=1.75+.6*k.roll(),low=y(t)-.55-r*.72
   k.orb(p=>p.y<-.4?0xb9d2f4:p.y<.15?0xe2edfc:0xffffff,t*long,low,q*(2.1+1.5*k.roll()),[r*1.35,r*.8,r*1.15],12)
  }
  for(const [t,e] of [[t0,-1],[t1,1]] as const)for(let i=0;i<5;i++){const r=.95+.4*k.roll();k.orb(p=>p.y<-.1?0xd5e5fa:0xffffff,t*long+e*(.15+.3*k.roll()),y(t)-.35-r*.75,(i-2)*2.05,[r,r*.85,r*1.25],11)}
 })
}
export function* skyBridges(parent:T.Object3D):Slow<void>{
 const root=new T.Group(),k=mason(61);root.name='sky-bridges';root.scale.set(1/span,1/rise,1/span)
 for(const [x,z,,h] of peaks)if(x!==hx){crossing(k,x,z,h);yield}
 k.finish(root,'sky-bridge',{cap:0xffffff,grain:.16,day:.2});parent.add(root)
 yield
 // Four bridges in one mesh, on four sides of the island: only the near one is in view.
 for(const o of root.children)if(o instanceof T.Mesh)tileGeometry(o.geometry,8)
}
