// Survey/visual pilot only. Local frame of the rotated western station:
// +u north, +v east; the track exits south, then turns west across the sea.
export const expressRail={gauge:.85,head:.665,half:1.65,center:-2.78,trainScale:1.25,lead:-12,radius:16}
export const expressGate={run:16,innerRadius:2.35,spring:3.45,deck:.43,outerRadius:3.05,plinthHalf:3.65,depth:2.4}
export const expressLine=(()=>{
 const out=[]
 for(let u=8.5;u>=-18;u-=.5)out.push([u,expressRail.center])
 for(let i=1;i<=72;i++){
  const a=i*Math.PI/96,r=expressRail.radius
  out.push([-18-r*Math.sin(a),expressRail.center-r*(1-Math.cos(a))])
 }
 // 135° takes the line northwest, into open water, not onto the nearby
 // resident island. End inside the luminous arch in open water.
 const [u,v]=out.at(-1)
 for(let d=.5;d<=expressGate.run;d+=.5)out.push([u+d*Math.SQRT1_2,v-d*Math.SQRT1_2])
 return out
})()
export const expressGatePoint=expressLine.at(-1)
export const expressGateYaw=3*Math.PI/4
export const expressWorld=(site,[u,v])=>({x:site.x+v,z:site.z-u})
const bounds=expressLine.reduce(([lo,hi,left,right],[u,v])=>[Math.min(lo,u),Math.max(hi,u),Math.min(left,v),Math.max(right,v)],[Infinity,-Infinity,Infinity,-Infinity])
export function expressCorridor(u,v,margin=0){
 const pad=expressGate.plinthHalf+expressGate.depth+margin
 if(u<bounds[0]-pad||u>bounds[1]+pad||v<bounds[2]-pad||v>bounds[3]+pad)return false
 const limit=expressRail.half+margin
 const [gu,gv]=expressGatePoint,du=u-gu,dv=v-gv
 if(Math.abs((du+dv)*Math.SQRT1_2)<=expressGate.plinthHalf+margin&&Math.abs((du-dv)*Math.SQRT1_2)<=expressGate.depth/2+margin)return true
 for(let i=0;i<expressLine.length-1;i++){
  const [x,z]=expressLine[i+1]
  const [a,b]=expressLine[i],dx=x-a,dz=z-b,t=Math.max(0,Math.min(1,((u-a)*dx+(v-b)*dz)/(dx*dx+dz*dz)))
  if(Math.hypot(u-a-t*dx,v-b-t*dz)<=limit)return true
 }
 return false
}
// Existing decorative apple's crown grazes the new rail guard. Only in a
// preview move it 2.5m east; its new land must be checked with all holdings.
export const expressApple={from:[-50,-88],to:[-47.5,-88]}
export const expressTree=(x,z)=>x===expressApple.from[0]&&z===expressApple.from[1]?expressApple.to:[x,z]
