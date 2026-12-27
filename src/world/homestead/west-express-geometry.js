// Local +u is north, +v is east. The portal is just off the north beach.
export const expressRail={gauge:.85,head:.665,half:1.65,center:-2.78,trainScale:1.25,lead:12}
export const expressGate={run:58,innerRadius:2.35,spring:3.45,deck:.43,outerRadius:3.05,plinthHalf:3.65,depth:2.4}
const start=-8.5
export const expressLine=Array.from({length:(expressGate.run-start)*2+1},(_,i)=>[start+i*.5,expressRail.center])
export const expressGatePoint=expressLine.at(-1)
export const expressGateYaw=Math.PI/2
export const expressWorld=(site,[u,v])=>({x:site.x+v,z:site.z-u})
export function expressCorridor(u,v,margin=0){
 const [end,center]=expressGatePoint,width=expressGate.plinthHalf+margin,depth=expressGate.depth/2+margin
 if(u>=end-depth&&u<=end+depth&&v>=center-width&&v<=center+width)return true
 const du=Math.max(0,start-u,u-end),dv=v-center
 return du*du+dv*dv<=(expressRail.half+margin)**2
}
// Keep the original south approach clear and move the north apple off the track.
export const expressApple={from:[-50,-88],to:[-47.5,-88]}
export const northApple={from:[-54,-112],to:[-47.5,-112]}
export function expressTree(x,z){
 for(const tree of [expressApple,northApple])if(x===tree.from[0]&&z===tree.from[1])return tree.to
 return [x,z]
}
