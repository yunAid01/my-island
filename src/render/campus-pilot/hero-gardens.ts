import * as T from 'three'
import {campusGround,campusHall} from '../../world/campus-pilot/layout.ts'
import {kit,soft} from '../city/city-kit.ts'
import {finish,made} from '../city/city-finish.ts'
import {atelierGeometry} from '../atelier/atelier.ts'
const cream=0xe5d9c4,soil=0x7c785a,leaf=0x749353
// Physically retained terraces outside the existing 16.8m stair passage.
// Match visible hillside height; each level has a foundation, stone coping,
// sloped planted soil, layered hedge and repeated flower mass.
export function heroGardens(root:T.Object3D,low=false){
 const k=kit(),flowers: {x:number,y:number,z:number,s:number,turn:number}[]=[]
 for(const side of [-1,1])for(let tier=0;tier<3;tier++){
  const x=campusHall.x+side*12.0,z=-7.8+tier*3.1,w=6.7,d=2.65,y=campusGround(x,z)+.37
  const base=Math.min(campusGround(x,z+d/2),campusGround(x,z-d/2))-.18
  k.as(made.ashlar).geo(soft,cream,x,(base+y)/2,z,w,y-base,d)
  k.as(made.stone).box(0xf1e6d1,x,y+.015,z,w+.12,.12,d+.12)
  k.as(made.lawn).geo(soft,soil,x,y+.14,z,w-.35,.24,d-.35)
  for(let i=0;i<9;i++){
   const xx=x-w/2+.50+i*(w-1)/8
   k.as(made.leaves).ball(i%3?leaf:0x8aa56e,xx,y+.44,z-.73,.37,.34,.47,8)
   if((i%3)===0)flowers.push({x:xx,y:y+.25,z:z+.38,s:.43+.07*Math.sin(i*4+tier),turn:i*1.8})
  }
  // Larger clipped evergreen accents at the terrace ends.
  for(const s of [-1,1]){
   k.as(made.leaves).ball(0x557950,x+s*2.72,y+.55,z-.1,.53,.50,.60,9)
   k.as(made.leaves).ball(0x6c985e,x+s*2.72,y+.78,z-.14,.42,.41,.44,9)
  }
 }
 const mat=finish(new T.MeshStandardMaterial({vertexColors:true,roughness:.83}),false)
 root.add(k.mesh('campus-retained-terraces',mat))
 // Reuse authored Blender flower clusters (same native asset, no new payload).
 const mesh=new T.InstancedMesh(atelierGeometry('posy'),new T.MeshStandardMaterial({vertexColors:true,roughness:.87}),flowers.length),o=new T.Object3D()
 flowers.forEach((p,i)=>{o.position.set(p.x,p.y,p.z);o.scale.setScalar(p.s);o.rotation.y=p.turn;o.updateMatrix();mesh.setMatrixAt(i,o.matrix)})
 mesh.name='campus-terrace-authored-flowers';mesh.receiveShadow=true;root.add(mesh)
}
