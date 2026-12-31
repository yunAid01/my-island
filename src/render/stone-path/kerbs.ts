// Edging stones along the paths.
import * as T from 'three'
import type {Spot} from './stone-path.ts'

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

// A plain loaf of stone for the many kerbs of a travel island: ten triangles,
// rounded by its normals alone. The buried underside is left out.
export function loafGeometry(){
 const xyz:number[]=[]
 for(const [h,w,d] of [[0,.5,.5],[1,.42,.33]] as const)for(const [x,z] of [[-1,-1],[-1,1],[1,1],[1,-1]] as const)xyz.push(x*w,h,z*d)
 const index=[4,5,6,4,6,7]
 for(let i=0;i<4;i++){const j=(i+1)%4;index.push(i,j,j+4,i,j+4,i+4)}
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 shape.setIndex(index)
 shape.computeVertexNormals()
 return shape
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
