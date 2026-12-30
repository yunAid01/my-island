import {BufferGeometry,Float32BufferAttribute,MeshStandardMaterial,type Group} from 'three'
import {shape} from '../pets/toys.ts'
import {tilledSoilGrain} from './soil-grain.ts'

// A gently banked soil row with real shallow planting hollows. Shared meshes
// are built once and scaled within the old bed footprint. The end profile is
// invariant, so neighboring plots meet without introducing a new divider.
function bank(spacing:number){
 const xSegments=8,zSegments=spacing?24:2,xyz:number[]=[],colors:number[]=[],uv:number[]=[],indices:number[]=[]
 for(let j=0;j<=zSegments;j++)for(let i=0;i<=xSegments;i++){
  const x=i/xSegments-.5,z=j/zSegments-.5
  const interior=Math.sin(Math.PI*j/zSegments)
  const shoulders=Math.pow(Math.max(0,1-4*x*x),.64)
  const hollow=(spacing?aHole(x,z,spacing):0)
  // Soft clumps along shoulders, not in the recessed seed pockets.
  const texture=(Math.sin(i*4.13+j*2.64)*.028+Math.cos(i*1.8-j*.64)*.025)*interior*(1-.6*hollow)
  const y=-.5+shoulders*(1-.30*hollow)+texture
  xyz.push(x,y,z);uv.push(x+.5,(z+.5)*2)
  const tint=.86+.125*shoulders-.18*hollow+(.053*Math.sin(i*2.8+j*3.2)+.035*Math.cos(i*1.32-j*.82))*interior
  colors.push(tint,tint*.98,tint*.94)
  if(i&&j){
   const n=j*(xSegments+1)+i,a=n-xSegments-2,b=a+1,c=n-1
   indices.push(a,c,b,b,c,n)
  }
 }
 const mesh=new BufferGeometry()
 mesh.name=spacing?'furrow-planted-hollows':'furrow-joined-seam'
 mesh.setAttribute('position',new Float32BufferAttribute(xyz,3))
 mesh.setAttribute('color',new Float32BufferAttribute(colors,3))
 mesh.setAttribute('uv',new Float32BufferAttribute(uv,2))
 mesh.setIndex(indices)
 mesh.computeVertexNormals()
 return mesh
}
function aHole(x:number,z:number,spacing:number){
 let h=0
 // Normalized pockets align with the three existing seedling positions.
 for(const center of [-spacing,0,spacing])h=Math.max(h,Math.max(0,1-Math.hypot(x/.28,(z-center)/.11))**1.7)
 return h
}
const planted=bank(.225),compact=bank(.289),seam=bank(0)
const materials=new Map<number,MeshStandardMaterial>()
export function furrow(root:Group,color:number,x:number,y:number,z:number,w:number,h:number,d:number,pockets=true){
 let material=materials.get(color)
 if(!material){material=new MeshStandardMaterial({color,roughness:.97,vertexColors:true,map:tilledSoilGrain});materials.set(color,material)}
 const mound=shape(root,pockets?(d<2?compact:planted):seam,color,x,y,z,w,h,d)
 mound.material=material
 return mound
}
