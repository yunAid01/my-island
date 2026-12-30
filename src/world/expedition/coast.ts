import {height,ease,ids,type Region} from '../land/terrain.ts'
import {harbor} from '../harbor/harbor.ts'
import {spanFor} from '../land/scale.ts'
import {distanceField} from './distance.ts'

// The land added round the six voyage islands that stand in a sea. Everything
// here is in terrain units. The first island keeps its exact ground; new land
// grows out of its shore by a distance that wanders, so the coast has capes and
// coves of its own. Rivers run on through it and the harbour keeps open water.
const {sin,cos,abs,hypot,min,max}=Math
export type CoastRegion=Exclude<Region,'home'|'sky'|'deep'>
export const hasCoast=(id:Region):id is CoastRegion=>id!=='home'&&id!=='sky'&&id!=='deep'
export const oldShore=(id:Region,r:number)=>id==='moon'&&r<9?-1.13:-.39

const cells=241,half=22,step=2*half/(cells-1)
type Coast={gap:Float32Array,lake:Uint8Array}
const kept=new Map<string,Coast>()
function survey(id:CoastRegion,seed:number):Coast{
 const key=id+'/'+seed,known=kept.get(key);if(known)return known
 const land=new Uint8Array(cells*cells),lake=new Uint8Array(cells*cells).fill(1)
 for(let j=0;j<cells;j++)for(let i=0;i<cells;i++){
  const x=i*step-half,z=j*step-half,r=hypot(x,z)
  if(r<16&&height(id,x,z,seed)>=oldShore(id,r))land[j*cells+i]=1
 }
 // Water that the open sea cannot reach is a lake and stays as it was.
 const open=[0];lake[0]=0
 while(open.length){
  const k=open.pop()!,i=k%cells,j=(k-i)/cells
  for(const [a,b] of [[i-1,j],[i+1,j],[i,j-1],[i,j+1]] as const){
   if(a<0||b<0||a>=cells||b>=cells)continue
   const q=b*cells+a
   if(lake[q]&&!land[q]){lake[q]=0;open.push(q)}
  }
 }
 const gap=distanceField(land,cells)
 for(let i=0;i<gap.length;i++){gap[i]=gap[i]!*step;if(land[i])lake[i]=0}
 if(kept.size>=12)kept.delete(kept.keys().next().value!)
 const coast={gap,lake};kept.set(key,coast);return coast
}
/** How far the new coast lies from the first one here. */
function reach(id:CoastRegion,x:number,z:number,seed:number){
 const a=Math.atan2(z,x),p=seed*2.39996+ids.indexOf(id)*1.7
 const wide=1.15*sin(2*a+p)+.85*sin(3*a-p*1.3)+.6*sin(5*a+p*.7)
 const small=.42*sin(x*1.05+1.3*sin(z*.6+p))*cos(z*.93-p)+.22*sin(x*2.3-z*1.7+p)+.11*sin(x*4.1+z*3.3)
 return max(1.5,4.25+wide+small)
}
/** Water kept open through the new land: positive inside it, by the distance to its bank. */
function channel(id:CoastRegion,x:number,z:number,seed:number){
 const n=.5*sin(1.41*x+seed*2.39996)*cos(1.25*z)+.24*sin(2.7*z+x),bank=.22*sin(z*1.9+x*.6)+.12*sin(z*4.3)
 const {x:px,start}=harbor(id,seed),span=spanFor(id),down=z-start/span
 // Boats, balloons and the lunar train come in from the south.
 const bay=min(2.15+.42*max(0,down-1)+bank-abs(x-px/span-.35*sin(down*.55)*ease(1.5,4,down)),(down-.1)*1.2)
 if(id==='amazon')return max(bay,1.47+.12*n+bank*ease(9,12,abs(z))+1.3*ease(9.5,16,abs(z))-abs(x-2.75*sin(z*.58)))
 if(id==='ice')return max(bay,min(1.9-.3*n+bank*ease(9,12,z)+1.5*ease(9.5,16,z)-abs(x-1.6*sin(z*.52)),z+5.3))
 return bay
}
/** Where a point lies on the new land: metres-free distances to its coast and to the first shore. */
export function coastAt(id:CoastRegion,x:number,z:number,seed:number){
 const {gap,lake}=survey(id,seed),u=(x+half)/step,v=(z+half)/step,i=Math.floor(u),j=Math.floor(v)
 if(i<0||j<0||i>=cells-1||j>=cells-1)return {inland:-9,from:9,lake:false}
 const a=u-i,b=v-j,k=j*cells+i
 const from=(gap[k]!*(1-a)+gap[k+1]!*a)*(1-b)+(gap[k+cells]!*(1-a)+gap[k+cells+1]!*a)*b
 const still=!!lake[Math.round(v)*cells+Math.round(u)]
 return {inland:min(reach(id,x,z,seed)-from,-channel(id,x,z,seed)),from,lake:still}
}
const rough:Record<CoastRegion,number>={lava:.75,ice:.8,amazon:.62,desert:.85,squirrel:.7,moon:.8}
export function coastHeight(id:CoastRegion,x:number,z:number,seed:number,old:number){
 const {inland,from,lake}=coastAt(id,x,z,seed)
 if(lake)return old
 if(inland<=0)return max(old,-3,-.39+inland*1.3)
 const p=seed*2.4
 // A beach first, then low rolling ground that rises to a few knolls.
 const roll=.5+.5*sin(x*.78+p+1.2*sin(z*.41))*cos(z*.69-.5*x+p)
 const knoll=max(0,sin(x*.47-z*.36+p*1.7)*cos(z*.52+x*.21-p))**2
 const crest=.34+rough[id]*(.55*roll+.95*knoll)+.05*sin(x*2.1+z*1.4+p)*cos(z*1.7-x)
 const y=-.39+min(inland*.42,.3)+crest*ease(.35,2.3,inland)
 // Near the first shore the ground comes down to meet it.
 return max(old,-.39+(y+.39)*ease(0,.95,from))
}
