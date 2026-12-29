import {height,ease,type Region} from './terrain.ts'
import {peaks,rim} from './sky.ts'

const TAU=2*Math.PI,angles=256
const shoreCache=new Map<string,Float32Array>()
export const expeditionGrowth=Math.SQRT2
// Fit the new shoreline in a full-map overview at both portrait and wide aspects.
export function expeditionOverviewExtent(aspect:number){return Math.max(17.1,18.1/aspect)*expeditionGrowth}
export const expeditionGrid={segments:228,size:44,oldStep:32/196,coreCells:98}
// Keep the original lattice near every existing house, path, quest and
// terrain contact. The extra coarser outer columns increase area, not props.
export function expeditionGridPoint(i:number){
 const {segments,size,oldStep,coreCells}=expeditionGrid,k=i-segments/2
 const d=Math.abs(k),core=coreCells*oldStep
 return Math.sign(k)*(d<=coreCells?d*oldStep:core+(size/2-core)*(d-coreCells)/(segments/2-coreCells))
}
function oldThreshold(id:Region,r:number){return id==='moon'&&r<9?-1.13:-.39}
function outline(id:Region,seed:number){
 const key=id+'/'+seed,stored=shoreCache.get(key);if(stored)return stored
 const arr=new Float32Array(angles)
 // Find the OUTER shore along each ray, never fill inland fjords or ponds.
 // Refine the last old dry sample against its exact original height field.
 for(let i=0;i<angles;i++){
  const a=i/angles*TAU,dx=Math.cos(a),dz=Math.sin(a)
  let r=14.75
  while(r>=3&&height(id,dx*r,dz*r,seed)<oldThreshold(id,r))r-=.17
  if(r<3){arr[i]=0;continue}
  let lo=r,hi=r+.17
  for(let j=0;j<6;j++){
   const m=(lo+hi)*.5
   if(height(id,dx*m,dz*m,seed)>=oldThreshold(id,m))lo=m;else hi=m
  }
  arr[i]=lo
 }
 if(shoreCache.size>=24)shoreCache.clear()
 shoreCache.set(key,arr);return arr
}
export function shoreRadius(id:Region,seed:number,a:number){
 const arr=outline(id,seed),v=(a/TAU%1+1)%1*angles,i=Math.floor(v),t=v-i
 return arr[i]!*(1-t)+arr[(i+1)%angles]!*t
}
export const deepExpandedRadius=11.6*expeditionGrowth
// New coastal land is the continuation of the same existing geography,
// never a detached parcel or a scale transform of the original content.
export function expeditionHeight(id:Region,x:number,z:number,seed:number){
 const old=height(id,x,z,seed)
 if(id==='home'||id==='sky')return old
 const r=Math.hypot(x,z),a=Math.atan2(z,x)
 if(id==='deep'){
  if(r<=11.6)return old
  const t=ease(11.6,13.4,r),edge=ease(deepExpandedRadius-1.3,deepExpandedRadius+.65,r)
  const floor=-2.25+.2*Math.sin(a*8+seed)*Math.cos(r*1.7)+.16*Math.sin(x*.85+z*.38)
  return old*(1-t)+t*(floor*(1-edge)-3*edge)
 }
 // Never alter an original walkable height, including beach shallows.
 if(old>=oldThreshold(id,r)||r<4.5)return old
 const inner=shoreRadius(id,seed,a)
 if(inner<4.5||r<inner-.12)return old
 const outer=inner*expeditionGrowth,from=r-inner,to=outer-r
 if(to<=0)return Math.max(old,-.39+to*1.3)
 // A low, gently rounded outer terrace with natural color/height variation;
 // at both shores the added geometry meets the existing beach datum.
 const swell=Math.min(.78,Math.max(0,Math.min(from,to))*.52)
 const detail=.09*Math.sin(x*1.1+z*.64+seed*2.4)*Math.cos(z*.84-x*.52)
 const y=-.39+swell*(1+detail)
 return Math.max(old,y)
}

// Preserve each authored cloud shelf and its bridge/waterfall openings.
// Outer shelves grow more toward open sky than toward neighboring shelves.
export function skyExpandedRadius(cx:number,cz:number,base:number,a:number,seed:number){
 const phase=seed*2.4+cx+cz,original=base*rim(a,phase)
 let enlarged=original*(cx===-1?1.35:1.94)
 const dx=Math.cos(a),dz=Math.sin(a)
 for(const [x,z,r] of peaks){
  if(x===cx&&z===cz)continue
  const ux=x-cx,uz=z-cz,d=Math.hypot(ux,uz),cos=(ux*dx+uz*dz)/d
  if(cos<=.18)continue
  // Keep an open gap between the facing cliff edges. The weighted bisector
  // gives larger original shelves their existing space first.
  const limit=(d*base/(base+r)-.35)/cos
  enlarged=Math.min(enlarged,Math.max(original,limit))
  if(cos>.86)enlarged=Math.min(enlarged,original+.08)
 }
 const falls=cx===-1||cx===7&&cz===-5||cx===-8
 if(falls&&dz>.86)enlarged=Math.min(enlarged,original+.03)
 return Math.max(original,enlarged)
}
export function oldSkyTop(cx:number,cz:number,base:number,h:number,x:number,z:number,seed:number){
 const a=Math.atan2(z-cz,x-cx),d=Math.hypot(x-cx,z-cz),b=d/(base*rim(a,seed*2.4+cx+cz))
 const phase=seed*2.4+cx+cz
 const v=.12*Math.sin(1.6*(x-cx)+phase+Math.cos(2*(z-cz)))*Math.sin(2.3*(z-cz))+.045*Math.cos((x-cx)*5+z-cz)
 return h+.1-.13*b**4+v*b
}
export function skyExpandedTop(cx:number,cz:number,base:number,h:number,x:number,z:number,seed:number){
 const a=Math.atan2(z-cz,x-cx),d=Math.hypot(x-cx,z-cz),old=base*rim(a,seed*2.4+cx+cz),outer=skyExpandedRadius(cx,cz,base,a,seed)
 if(d<=old)return oldSkyTop(cx,cz,base,h,x,z,seed)
 const sx=cx+Math.cos(a)*old,sz=cz+Math.sin(a)*old
 const t=(d-old)/Math.max(.001,outer-old)
 const lip=oldSkyTop(cx,cz,base,h,sx,sz,seed)
 return lip+Math.sin(Math.PI*Math.min(1,t))*(.06+.05*Math.sin(x*2+z))-.08*ease(0,1,t)
}
export function addedSkyFloor(x:number,z:number,seed:number){
 let result:number|null=null
 for(const [cx,cz,r,h] of peaks){
  const a=Math.atan2(z-cz,x-cx),d=Math.hypot(x-cx,z-cz)
  if(d>=skyExpandedRadius(cx,cz,r,a,seed)-.12)continue
  const y=skyExpandedTop(cx,cz,r,h,x,z,seed)
  result=Math.max(result??-Infinity,y)
 }
 return result
}