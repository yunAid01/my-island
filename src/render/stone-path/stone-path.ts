import * as T from 'three'
import {grainTile} from '../parts/material-grain.ts'
import {sandstoneFinish} from '../parts/sandstone-finish.ts'
export {type Kerb,kerbs,kerbGeometry,loafGeometry} from './kerbs.ts'

// One way of paving for the home island and the park. Every lane, square and
// doorstep is joined into a single outline before any stone is laid, so roads
// flow into each other instead of lying on top of one another.
export type Spot=readonly [number,number]
// A lane of changing width names its widest half in `most`, so that far spots cost little.
export type Walk={line:readonly Spot[],half:number|((x:number,z:number)=>number),most?:number}
export type Field=(x:number,z:number)=>number

// Round the turns of a lane without moving its straight stretches.
export function soften(line:readonly Spot[],radius:number):Spot[]{
 const out:Spot[]=[line[0]!]
 for(let i=1;i<line.length-1;i++){
  const [a,b,c]=[line[i-1]!,line[i]!,line[i+1]!]
  const toward=(p:Spot):Spot=>{
   const t=Math.min(.48,radius/Math.max(1e-6,Math.hypot(p[0]-b[0],p[1]-b[1])))
   return [b[0]+(p[0]-b[0])*t,b[1]+(p[1]-b[1])*t]
  }
  const from=toward(a),to=toward(c)
  for(let k=0;k<=6;k++){
   const t=k/6,u=1-t
   out.push([u*u*from[0]+2*u*t*b[0]+t*t*to[0],u*u*from[1]+2*u*t*b[1]+t*t*to[1]])
  }
 }
 out.push(line[line.length-1]!)
 return out
}

export {pathField} from '../land/path-field.ts'
export const slab=(x:number,z:number,hx:number,hz:number,round=.8):Field=>(px,pz)=>{
 const u=Math.abs(px-x)-hx+round,v=Math.abs(pz-z)-hz+round
 return Math.hypot(Math.max(u,0),Math.max(v,0))+Math.min(Math.max(u,v),0)-round
}

type Bounds={x0:number,x1:number,z0:number,z1:number}
export type Paving={at:[number,number,number][],index:number[],loops:Spot[][]}
// Triangulate the inside of a field and trace its rim. Edges are clipped on
// the outline itself, so they stay smooth on a coarse grid.
export function layPath(field:Field,{x0,x1,z0,z1}:Bounds,step:number,keep:(x:number,z:number)=>boolean=()=>true):Paving{
 const nx=Math.ceil((x1-x0)/step),nz=Math.ceil((z1-z0)/step),w=nx+1
 const d=new Float32Array(w*(nz+1))
 // Look at the middle of each patch first. No field here climbs faster than two
 // metres a metre, so far from the stones the rest of the patch is open lawn.
 const patch=6,far=2*(Math.hypot(patch,patch)/2+1.5)*step
 for(let b=0;b<=nz;b+=patch)for(let a=0;a<=nx;a+=patch){
  const lawn=field(x0+(a+(patch-1)/2)*step,z0+(b+(patch-1)/2)*step)>far
  for(let j=b;j<Math.min(b+patch,nz+1);j++)for(let i=a;i<Math.min(a+patch,nx+1);i++){
   const e=lawn?far:field(x0+i*step,z0+j*step)
   d[j*w+i]=Math.abs(e)<1e-4?1e-4:e
  }
 }
 const at:Paving['at']=[],index:number[]=[],ids=new Map<string,number>(),next=new Map<number,number>()
 const add=(key:string,make:()=>[number,number,number])=>{
  let n=ids.get(key)
  if(n===undefined){n=at.length;ids.set(key,n);at.push(make())}
  return n
 }
 const corner=(k:number)=>add('c'+k,()=>[x0+k%w*step,z0+Math.floor(k/w)*step,-d[k]!])
 const cross=(a:number,b:number)=>{
  if(a>b)[a,b]=[b,a]
  return add(a+'_'+b,()=>{
   const t=d[a]!/(d[a]!-d[b]!),ax=a%w,az=Math.floor(a/w)
   return [x0+(ax+(b%w-ax)*t)*step,z0+(az+(Math.floor(b/w)-az)*t)*step,0]
  })
 }
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const a=j*w+i,b=a+1,c=a+w,e=c+1
  if(d[a]!>0&&d[b]!>0&&d[c]!>0&&d[e]!>0)continue
  const covered=!keep(x0+(i+.5)*step,z0+(j+.5)*step)
  // Counter-clockwise from above, so the paving faces the sky.
  for(const tri of [[a,c,b],[b,c,e]] as const){
   const poly:number[]=[]
   let leave=-1,enter=-1
   for(let k=0;k<3;k++){
    const p=tri[k]!,q=tri[(k+1)%3]!,inside=d[p]!<0
    if(inside&&!covered)poly.push(corner(p))
    if(inside!==(d[q]!<0)){
     const m=cross(p,q)
     if(!covered)poly.push(m)
     if(inside)leave=m;else enter=m
    }
   }
   if(leave>=0)next.set(leave,enter)
   for(let k=2;k<poly.length;k++)index.push(poly[0]!,poly[k-1]!,poly[k]!)
  }
 }
 // Open runs, cut by the grid bounds, are followed from their first point.
 const loops:Spot[][]=[],ends=new Set(next.values()),heads=[...next.keys()].filter(k=>!ends.has(k))
 while(next.size){
  const start=heads.pop()??next.keys().next().value!,loop:Spot[]=[]
  let k:number|undefined=start
  while(k!==undefined&&next.has(k)){
   loop.push([at[k]![0],at[k]![1]])
   const to:number=next.get(k)!
   next.delete(k);k=to
  }
  if(k!==undefined)loop.push([at[k]![0],at[k]![1]])
  loops.push(loop)
 }
 return {at,index,loops}
}
export const limestone=[0xf1c691,0xf5d7ab,0xeab483,0xffdfa9,0xf0c997] as const
export const sandstone=0xe6c9a1

// The staggered, rounded stones of the voyage islands, in the home sandstone.
export function pathMaterial(tint:number=sandstone){
 const material=new T.MeshStandardMaterial({color:tint,roughness:.95})
 material.name='staggered sandstone'
 material.customProgramCacheKey=()=>'stone-path-v1'
 material.onBeforeCompile=shader=>{
  shader.uniforms.islandGrain={value:grainTile()}
  shader.vertexShader='attribute float rim; varying float vRim; varying vec2 vWalk;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vRim=rim;
   vWalk=position.xz;
  `)
  shader.fragmentShader=sandstoneFinish+'varying float vRim; varying vec2 vWalk;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float grainFade=1.-smoothstep(.12,.55,length(fwidth(vWalk)));
   vec2 block=mat2(.94,.342,-.342,.94)*vWalk*vec2(1.31,1.91);
   block.x+=.5*mod(floor(block.y),2.);
   vec2 q=abs(fract(block)-.5)-vec2(.39,.345);
   float edge=length(max(q,0.))+min(max(q.x,q.y),0.);
   float grout=smoothstep(.046,.105,edge)*grainFade;
   float lit=smoothstep(-.09,.03,edge)*(1.-smoothstep(.03,.07,edge))*grainFade;
   float variation=fract(sin(dot(floor(block),vec2(79.1,37.3)))*5427.17);
   float pores=texture2D(islandGrain,vWalk*.8).g-.5;
   diffuseColor.rgb=cutStone(diffuseColor.rgb,variation,pores)*(1.+.09*lit-.31*grout);
   // Contact shade where the stones tuck in under the kerb.
   diffuseColor.rgb*=1.-.22*(1.-smoothstep(.08,.34,vRim));
  `)
 }
 return material
}
