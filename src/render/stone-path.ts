import * as T from 'three'

// One way of paving for the home island and the park. Every lane, square and
// doorstep is joined into a single outline before any stone is laid, so roads
// flow into each other instead of lying on top of one another.
export type Spot=readonly [number,number]
export type Walk={line:readonly Spot[],half:number|((x:number,z:number)=>number)}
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

// Metres to the edge of the paving: negative on the stones, positive outside.
// Separate lanes blend over `join` metres, which rounds every inner corner.
export function pathField(walks:readonly Walk[],areas:readonly Field[]=[],join=1.2):Field{
 const lanes=walks.map(({line,half})=>line.slice(1).map(([u,v],i)=>{
  const [x,z]=line[i]!,dx=u-x,dz=v-z
  return {x,z,dx,dz,size:dx*dx+dz*dz||1,half}
 }))
 // Lanes of one width can be skipped while they are too far away to matter.
 const reach=walks.map(({line,half})=>{
  const xs=line.map(p=>p[0]),zs=line.map(p=>p[1]),wide=typeof half==='number'?half:Infinity
  return {x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs),wide}
 })
 return (x,z)=>{
  let edge=1e3
  const blend=(d:number)=>{
   const h=Math.max(0,1-Math.abs(edge-d)/join)
   edge=Math.min(edge,d)-h*h*join/4
  }
  for(let i=0;i<lanes.length;i++){
   const lane=lanes[i]!,box=reach[i]!
   if(Math.max(box.x0-x,x-box.x1,box.z0-z,z-box.z1)-box.wide>edge+join)continue
   let near=1e3
   for(const s of lane){
    const t=Math.max(0,Math.min(1,((x-s.x)*s.dx+(z-s.z)*s.dz)/s.size)),u=s.x+t*s.dx,v=s.z+t*s.dz
    near=Math.min(near,Math.sqrt((x-u)**2+(z-v)**2)-(typeof s.half==='number'?s.half:s.half(u,v)))
   }
   blend(near)
  }
  for(const area of areas)blend(area(x,z))
  return edge
 }
}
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
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  const e=field(x0+i*step,z0+j*step)
  d[j*w+i]=Math.abs(e)<1e-4?1e-4:e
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

export type Kerb={x:number,z:number,yaw:number,length:number}
export function kerbs(loops:readonly Spot[][],size:number){
 const out:Kerb[]=[]
 for(const loop of loops){
  if(loop.length<3)continue
  const run=[0]
  for(let i=1;i<loop.length;i++)run.push(run[i-1]!+Math.hypot(loop[i]![0]-loop[i-1]![0],loop[i]![1]-loop[i-1]![1]))
  const total=run[run.length-1]!,count=Math.max(1,Math.round(total/size))
  let i=1
  const point=(s:number):Spot=>{
   while(i<run.length-1&&run[i]!<s)i++
   const a=loop[i-1]!,b=loop[i]!,t=(s-run[i-1]!)/Math.max(1e-6,run[i]!-run[i-1]!)
   return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
  }
  let a=point(0)
  for(let k=1;k<=count;k++){
   const b=point(total*k/count)
   out.push({x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,yaw:Math.atan2(b[1]-a[1],b[0]-a[0]),length:Math.hypot(b[0]-a[0],b[1]-a[1])})
   a=b
  }
 }
 return out
}

// Three rings of clipped corners, with a sloped shoulder catching the light.
export function kerbGeometry(){
 const xyz:number[]=[],index:number[]=[]
 for(const [h,w] of [[0,.96],[.72,1],[1,.82]] as const){
  for(const [x,z] of [[-1,-.64],[-1,.64],[-.84,1],[.84,1],[1,.64],[1,-.64],[.84,-1],[-.84,-1]] as const)xyz.push(x*w*.5,h,z*w*.5)
 }
 for(let i=0;i<16;i++){
  const j=i%8===7?i-7:i+1
  index.push(i,j,j+8,i,j+8,i+8)
 }
 for(let i=17;i<23;i++)index.push(16,i,i+1)
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 shape.setIndex(index)
 shape.computeVertexNormals()
 return shape
}
export const limestone=[0xf1c691,0xf5d7ab,0xeab483,0xffdfa9,0xf0c997] as const
export const sandstone=0xe6c9a1

// The staggered, rounded stones of the voyage islands, in the home sandstone.
export function pathMaterial(tint:number=sandstone){
 const material=new T.MeshStandardMaterial({color:tint,roughness:.95})
 material.name='staggered sandstone'
 material.customProgramCacheKey=()=>'stone-path-v1'
 material.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float rim; varying float vRim; varying vec2 vWalk;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vRim=rim;
   vWalk=position.xz;
  `)
  shader.fragmentShader='varying float vRim; varying vec2 vWalk;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float grainFade=1.-smoothstep(.12,.55,length(fwidth(vWalk)));
   vec2 block=mat2(.94,.342,-.342,.94)*vWalk*vec2(1.31,1.91);
   block.x+=.5*mod(floor(block.y),2.);
   vec2 q=abs(fract(block)-.5)-vec2(.39,.345);
   float edge=length(max(q,0.))+min(max(q.x,q.y),0.);
   float grout=smoothstep(.046,.105,edge)*grainFade;
   float lit=smoothstep(-.09,.03,edge)*(1.-smoothstep(.03,.07,edge))*grainFade;
   float variation=fract(sin(dot(floor(block),vec2(79.1,37.3)))*5427.17);
   float mottling=.02*sin(16.*vWalk.x+3.*sin(11.*vWalk.y))*cos(12.*vWalk.y-2.*vWalk.x)*grainFade;
   diffuseColor.rgb*=.9+.15*variation+mottling+.04*lit-.27*grout;
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.03,.97,.9),step(.72,variation));
   // Contact shade where the stones tuck in under the kerb.
   diffuseColor.rgb*=1.-.22*(1.-smoothstep(.08,.34,vRim));
  `)
 }
 return material
}
