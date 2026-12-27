import * as T from 'three'
import {districtPath,masterplanAvoid} from './masterplan-layout.ts'
import {masterplanSurfaceY} from './masterplan-terrain.ts'
const r=(n:number)=>{const v=Math.sin(n*94.3+7.5)*41327.43;return v-Math.floor(v)}
function canopyGeo(){
 const g=new T.IcosahedronGeometry(1,0),p=g.getAttribute('position'),normal=g.getAttribute('normal'),v=new T.Vector3()
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();normal.setXYZ(i,v.x,v.y,v.z)}
 return g
}
export function masterplanGardenTrees(root:T.Object3D){
 // Original decorative planting along the conceptual open-space ribbons.
 // No placement represents the actual geographic campus or an access route.
 const plants:{x:number;z:number;size:number;c:number}[]=[]
 const choices=[0x57865a,0x66975b,0x407a4e,0xe3a9ba,0xeab9ca]
 function plant(x:number,z:number,i:number){
  if(masterplanAvoid(x,z)||x>-5&&x<35&&z>-32&&z<29||Math.hypot(x+13,z-36)<9)return
  if(plants.some(p=>Math.hypot(p.x-x,p.z-z)<3.7))return
  plants.push({x,z,size:1.25+r(i+11)*.65,c:choices[i%choices.length]!})
 }
 let i=0
 for(const points of districtPath){
  const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z))),n=Math.max(2,Math.round(curve.getLength()/8))
  for(let j=1;j<n;j++){
   const p=curve.getPoint(j/n),t=curve.getTangent(j/n),s=j%2?1:-1
   plant(p.x+t.z*s*4.3,p.z-t.x*s*4.3,i++)
  }
 }
 // Small clusters break up the vacant front and civic green areas.
 for(const [x,z] of [[-20,43],[-15,49],[28,35],[37,39],[44,35],[50,44],[37,51],[-8,46],[8,42],[17,48],[-32,12],[-53,4],[-55,-13],[-5,-87],[19,-89],[31,-64],[37,-58],[26,-61]] as const)plant(x,z,i++)
 const list=plants.slice(0,70),dummy=new T.Object3D(),trunks=new T.InstancedMesh(new T.CylinderGeometry(.11,.20,1,6),new T.MeshStandardMaterial({color:0x8a735c,roughness:.95}),list.length)
 const crowns=new T.InstancedMesh(canopyGeo(),new T.MeshStandardMaterial({color:0xffffff,roughness:.92}),list.length)
 list.forEach((p,j)=>{
  const y=masterplanSurfaceY(p.x,p.z)
  dummy.position.set(p.x,y+p.size*.48,p.z);dummy.scale.set(.8,p.size,1);dummy.rotation.set(0,0,0);dummy.updateMatrix();trunks.setMatrixAt(j,dummy.matrix)
  dummy.position.y=y+p.size*1.06;dummy.scale.set(p.size,p.size*.81,p.size*(.85+.22*r(j)));dummy.rotation.y=j*1.9;dummy.updateMatrix();crowns.setMatrixAt(j,dummy.matrix);crowns.setColorAt(j,new T.Color(p.c))
 })
 trunks.name='campus-concept-garden-trunks';crowns.name='campus-concept-garden-canopies';root.add(trunks,crowns)
}
export function distantMountainLayers(root:T.Object3D){
 for(const [z,w,h,c] of [[-258,540,48,0x63866b],[-333,630,59,0x72938a]] as const){
  const g=new T.PlaneGeometry(w,128,40,16);g.rotateX(-Math.PI/2);g.translate(0,0,z)
  const p=g.getAttribute('position')
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),zz=p.getZ(i),m=Math.exp(-(((zz-z)/44)**2))
   const peak=.48+.26*Math.sin(x*.019+z*.063)+.16*Math.cos(x*.041-z*.018)+.10*Math.sin(x*.065)
   p.setY(i,8+m*h*peak)
  }
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:1}));mesh.name='campus-abstract-distant-mountain';root.add(mesh)
 }
}
