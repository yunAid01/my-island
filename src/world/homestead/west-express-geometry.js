// Local +u is north, +v is east. The train leaves the north end of the
// canopy and turns right over open water, reaching the gate facing east.
export const expressRail={gauge:.85,head:.665,half:1.65,center:-2.78,trainScale:1.25,lead:12,radius:22}
export const expressGate={run:16,innerRadius:2.35,spring:3.45,deck:.43,outerRadius:3.05,plinthHalf:3.65,depth:2.4}
export const expressLine=(()=>{
 const out=[],straight=60,{center,radius}=expressRail
 for(let u=-8.5;u<=straight;u+=.5)out.push([u,center])
 // Tangent quarter turn. The train and guard rails sample the same path.
 const steps=Math.ceil(Math.PI*radius)
 for(let i=1;i<=steps;i++){
  const a=Math.PI*.5*i/steps
  out.push([straight+radius*Math.sin(a),center+radius*(1-Math.cos(a))])
 }
 const [u,v]=out.at(-1)
 for(let d=.5;d<=expressGate.run;d+=.5)out.push([u,v+d])
 return out
})()
export const expressGatePoint=expressLine.at(-1)
export const expressGateYaw=0
export const expressWorld=(site,[u,v])=>({x:site.x+v,z:site.z-u})
const bounds=expressLine.reduce(([lo,hi,left,right],[u,v])=>[Math.min(lo,u),Math.max(hi,u),Math.min(left,v),Math.max(right,v)],[Infinity,-Infinity,Infinity,-Infinity])
export function expressCorridor(u,v,margin=0){
 const pad=expressGate.plinthHalf+expressGate.depth+margin
 if(u<bounds[0]-pad||u>bounds[1]+pad||v<bounds[2]-pad||v>bounds[3]+pad)return false
 const limit=expressRail.half+margin
 const [gu,gv]=expressGatePoint,width=expressGate.plinthHalf+margin,depth=expressGate.depth/2+margin
 if(u>=gu-width&&u<=gu+width&&v>=gv-depth&&v<=gv+depth)return true
 for(let i=0;i<expressLine.length-1;i++){
  const [x,z]=expressLine[i+1]
  const [a,b]=expressLine[i],dx=x-a,dz=z-b,t=Math.max(0,Math.min(1,((u-a)*dx+(v-b)*dz)/(dx*dx+dz*dz)))
  if(Math.hypot(u-a-t*dx,v-b-t*dz)<=limit)return true
 }
 return false
}
// Keep the original south approach clear and move the north apple off the track.
export const expressApple={from:[-50,-88],to:[-47.5,-88]}
export const northApple={from:[-54,-112],to:[-47.5,-112]}
export function expressTree(x,z){
 for(const tree of [expressApple,northApple])if(x===tree.from[0]&&z===tree.from[1])return tree.to
 return [x,z]
}
