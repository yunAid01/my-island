import {BoxGeometry,Float32BufferAttribute,MeshStandardMaterial,type Group} from 'three'
import {shape} from '../pets/toys.ts'
import {tilledSoilGrain} from './soil-grain.ts'

// Shared thin soil section. Dark cut sides and a gently mottled, warm upper
// surface give the continuous field a sense of depth without extra meshes.
// Uniform colours on all outer top edges keep adjacent cells seamless.
const section=new BoxGeometry(1,1,1,3,1,3)
section.name='tilled-soil-cut-section'
const p=section.attributes.position!,n=section.attributes.normal!,colors:number[]=[]
for(let i=0;i<p.count;i++){
 const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
 const top=n.getY(i)>.5,inside=Math.max(0,1-4*x*x)*Math.max(0,1-4*z*z)
 const soil=top?.95+inside*(.036*Math.sin(x*20+z*6)-.064*Math.cos(z*17-x*5)):.76+.09*(y+.5)
 colors.push(soil,soil*.97,soil*.9)
}
section.setAttribute('color',new Float32BufferAttribute(colors,3))
const earth=0x8f5538
const material=new MeshStandardMaterial({color:earth,roughness:.99,vertexColors:true,map:tilledSoilGrain})
export function tilledBed(root:Group,x:number,y:number,z:number,w:number,d:number){
 const mesh=shape(root,section,earth,x,y,z,w,.142,d)
 mesh.material=material
 return mesh
}
