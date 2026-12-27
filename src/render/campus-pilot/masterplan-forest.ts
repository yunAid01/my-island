import * as T from 'three'
import {masterplanAvoid} from './masterplan-layout.ts'
import {masterplanSurfaceY} from './masterplan-terrain.ts'
const random=(n:number)=>{const v=Math.sin(n*73.91+19.7)*43758.5453;return v-Math.floor(v)}
// The outdoor overview uses a single cheap instanced canopy mesh. Dense
// foliage is concentrated on wooded slopes, never under modeled buildings
// or on the fictional decorative paths. No actual site tree positions.
export function masterplanForest(root:T.Object3D){
 const positions:{x:number;z:number;r:number;s:number;c:number}[]=[]
 let i=0
 for(let z=-204;z<=95;z+=5.15)for(let x=-190;x<=190;x+=5.15){
  const n=i++,xx=x+(random(n*5)-.5)*4.0,zz=z+(random(n*7+1)-.5)*4.0
  const flank=Math.abs(xx+6)>60,back=zz<-108,high=masterplanSurfaceY(xx,zz)>17,front=zz>43&&Math.abs(xx)>34
  if(!flank&&!back&&!high&&!front||masterplanAvoid(xx,zz)||xx>-52&&xx<48&&zz>-95&&zz<58)continue
  const edge=1-Math.min(1,Math.max(0,(Math.abs(xx)-155)/42,(zz-60)/42,(-zz-185)/30))
  const chance=(flank||back||high?.98:.65)*Math.max(.66,edge)
  if(random(n*13+4)>chance)continue
  const r=2.60+.79*random(n*11+3),s=2.6+1.75*random(n*17+2)
  const colors=[0x28573e,0x356547,0x426d49,0x316149,0x4b7851,0x36684b]
  positions.push({x:xx,z:zz,r,s,c:colors[Math.floor(random(n*3+9)*colors.length)]!})
 }
 // Hard budget: 2530 × 20 triangles, one draw call. Prefer visible nearer slopes.
 positions.sort((a,b)=>Math.abs(a.x)*.5+Math.abs(a.z+50)*.8-Math.abs(b.x)*.5-Math.abs(b.z+50)*.8)
 const list=positions.slice(0,2530),geo=new T.IcosahedronGeometry(1,0)
 const normal=geo.getAttribute('normal'),position=geo.getAttribute('position'),v=new T.Vector3()
 for(let j=0;j<position.count;j++){v.fromBufferAttribute(position,j).normalize();normal.setXYZ(j,v.x,v.y,v.z)}
 const mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:0xffffff,roughness:.95,flatShading:false}),list.length)
 const dummy=new T.Object3D()
 list.forEach((p,j)=>{
  dummy.position.set(p.x,masterplanSurfaceY(p.x,p.z)+p.s*.52,p.z)
  dummy.rotation.set(.13*Math.sin(j*.7),j*2.399,.12*Math.cos(j*1.17))
  dummy.scale.set(p.r*(.85+.25*random(j+17)),p.s*.72,p.r*(.8+.3*random(j+9)))
  dummy.updateMatrix();mesh.setMatrixAt(j,dummy.matrix);mesh.setColorAt(j,new T.Color(p.c))
 })
 mesh.name='campus-wooded-mountain-canopy';mesh.castShadow=false;mesh.receiveShadow=false;mesh.computeBoundingSphere();root.add(mesh)
}
