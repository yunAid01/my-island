import {gardenBridge,gardenConnectorArea} from '../../../world/park/park-garden-district.ts'
import * as T from 'three'
import {group,shape} from '../../pets/toys.ts'
import {sides} from '../../vehicles/transport.ts'
import {paint} from '../island/paint.ts'
import {parkClear} from '../../../world/park/theme-park.ts'
import {parkAttendants} from '../../../world/park/park-social.ts'
import {parkPaving} from '../park-paths.ts'
import {hauntedSite} from '../../../world/park/park-haunt.ts'
import {PI,sin,cos} from './paint.ts'
import {hedgeGeometry} from './hedges.ts'

const avenueContains=(x:number,z:number,pad=0)=>parkPaving(x,z)<=pad
// Garden carpets are low groundcover, not raised scenery that players can
// walk through. Authored lozenge beds have layered leaves and three colours
// of blossom; the paths and attraction doorways remain physically clear.
type GardenPlot=readonly [number,number,number,number]
export const gardenPlots:GardenPlot[]=[]
const allowedGround=(x:number,z:number)=>{
 if(!parkClear(x,z)||avenueContains(x,z,.45)||gardenConnectorArea(x,z,.5))return false
 // Preserve the pet district, staff/queue zone and the curved east/west
 // approaches (whose stone surface comes from park-island).
 if(x>29&&x<52&&z> -57&&z< -39)return false
 if(Math.abs(x-hauntedSite.x)<5.3&&Math.abs(z-hauntedSite.z)<6.2)return false
 if(Math.abs(x)>19&&Math.abs(x)<49&&z> -15.5&&z< -7.3)return false
 if(Math.abs(x)>15&&Math.abs(x)<23&&z> -43&&z< -12)return false
 if(Math.abs(x)>2&&Math.abs(x)<18&&z> -50&&z< -44)return false
 if(parkAttendants.some(a=>Math.hypot(x-a.x,z-a.z)<2.8))return false
 return ![-1,1].some(side=>[-31.872,-18.76,.689,11.91].some(q=>Math.hypot(x-side*26.73,z-q)<3.35))
}
export function groundBloom(pink:boolean){
 const g=new T.Group(),leaf=new T.BufferGeometry()
 leaf.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.082,.027,.13,0,.087,.26,.082,.027,.13,0,.044,.113],3))
 leaf.setIndex([0,1,4,1,2,4,2,3,4,3,0,4]);leaf.computeVertexNormals()
 for(let k=0;k<3;k++){
  const l=shape(g,leaf,k%2?0x4b8d61:0x69a56c,0,0,0,1,1,1)
  l.rotation.y=k*PI*2/3+.24
 }
 for(const a of [0,PI/2]){
  shape(g,new T.PlaneGeometry(.032,.24),0x4e985d,0,.12,0).rotation.y=a
 }
 const petals=pink?7:5
 for(let k=0;k<petals;k++){
  const a=group(g);a.rotation.y=k*PI*2/petals
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([0,.24,0,-.074,.278,.083,0,.325,.152,.074,.278,.083,0,.29,.071],3))
  geo.setIndex([0,1,4,1,2,4,2,3,4,3,0,4]);geo.computeVertexNormals()
  shape(a,geo,pink?0xf8add0:0xffefd0,0,0,0)
 }
 shape(g,new T.CircleGeometry(.059,8),pink?0xf1b154:0xe4a445,0,.295,0).rotation.x=-PI/2
 return paint(g,'park-bloom')
}
export function drifts(scene:T.Scene){
 const points:{x:number,z:number,s:number,angle:number,kind:number}[]=[]
 const ground=new T.Group(),land:number[]=[],landColors:number[]=[]
 const gardenTints=[0x54804c,0x6b985b,0x839f66,0x99b97a].map(c=>new T.Color(c))
 for(let i=0;i<gardenPlots.length;i++){
  const [x,z,rx,rz]=gardenPlots[i]!
  // Two intentional contour bands instead of a uniform scatter. The flowers
  // are ankle-scale and the mottled ground remains inside the garden.
  // A shaped lawn carpet with a soft graduated edge reads as landscaping
  // rather than a handful of randomly scattered flowers. A clipped polar
  // mesh leaves every path and actor interaction footprint untouched.
  const vertex=(angle:number,r:number):[number,number,number]=>{
   const scallop=1+.045*cos(angle*5+i*.7)+.03*sin(angle*9)
   return [x+cos(angle)*rx*r*scallop,-.079,z+sin(angle)*rz*r*scallop]
  }
  const put=(a:[number,number,number],b:[number,number,number],c:[number,number,number],j:number)=>{
   if([a,b,c].some(v=>!allowedGround(v[0],v[2])))return
   const col=gardenTints[j]!
   for(const v of [a,b,c]){land.push(...v);landColors.push(col.r,col.g,col.b)}
  }
  for(let j=0;j<4;j++)for(let k=0;k<48;k++){
   const a=k*PI/24,b=(k+1)*PI/24,lo=j/4,hi=(j+1)/4
   const p=vertex(a,lo),q=vertex(b,lo),r=vertex(b,hi),t=vertex(a,hi)
   if(j>0)put(p,q,r,j)
   put(p,r,t,j)
  }
  const count=Math.min(86,Math.floor(rx*rz*7.4))
  for(let j=0;j<count;j++){
   const golden=j*2.39996+i*.65
   const r=Math.sqrt((j+.5)/count)
   const px=x+cos(golden)*r*rx,pz=z+sin(golden)*r*rz
   if(!allowedGround(px,pz))continue
   const kind=(i+j)%3===0?1:0
   points.push({x:px,z:pz,s:.64+.22*cos(i*4.7+j*2.4)+.17*(r<.64?1:0),angle:golden,kind})
  }
  // Pebbled moss rosettes visually tie the contour together but stay flat.
  for(let k=0;k<32;k++){
   const a=k*PI/16
   const px=x+cos(a)*rx*.93,pz=z+sin(a)*rz*.93
   if(!allowedGround(px,pz))continue
   shape(ground,new T.CircleGeometry(.19,7),k%3?0x709b6a:0x8dae72,px,-.08,pz,1+.28*cos(k*2.7),1,1).rotateX(-PI/2)
  }
 }
 const lawnGeo=new T.BufferGeometry()
 lawnGeo.setAttribute('position',new T.Float32BufferAttribute(land,3))
 lawnGeo.setAttribute('color',new T.Float32BufferAttribute(landColors,3))
 lawnGeo.computeVertexNormals()
 const lawn=new T.Mesh(lawnGeo,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}))
 lawn.name='park-ornamental-lawn';lawn.receiveShadow=true;scene.add(lawn)
 scene.add(paint(ground,'park-garden-rosettes'))
 for(let kind=0;kind<2;kind++){
  const model=groundBloom(kind===1),places=points.filter(v=>v.kind===kind)
  const carpet=new T.InstancedMesh(model.geometry,model.material,places.length)
  carpet.name='park-garden-carpet-'+kind
  carpet.castShadow=false;carpet.receiveShadow=true
  const stamp=new T.Object3D()
  places.forEach(({x,z,s,angle},i)=>{
   stamp.position.set(x,-.11,z);stamp.rotation.y=angle;stamp.scale.setScalar(s);stamp.updateMatrix()
   carpet.setMatrixAt(i,stamp.matrix)
   carpet.setColorAt(i,new T.Color(kind?[0xfff3ff,0xffd4be,0xe2d9ff][i%3]!: [0xffffff,0xffe4a2,0xf0e9b9][i%3]!))
  })
  scene.add(carpet)
 }
 // Sculpted hedges on the OUTSIDE of the existing walk limit. These give
 // the outer gardens volume without adding invisible collision obstacles.
 const shrub=hedgeGeometry()
 const border:{x:number,z:number}[]=[]
 for(const side of sides)for(let z=-68;z<=12;z+=1.36){
  if(side>0&&Math.abs(z-gardenBridge.z)<gardenBridge.half+1.1)continue // leave the new bridge entry clear
  border.push({x:side*64.05,z})
 }
 for(let x=-61.7;x<=61.7;x+=1.36)border.push({x,z:-70.97})
 const rim=new T.InstancedMesh(shrub,new T.MeshStandardMaterial({vertexColors:true,roughness:.94}),border.length)
 rim.name='park-border-hedges';rim.castShadow=true;rim.receiveShadow=true
 const stamp=new T.Object3D()
 border.forEach(({x,z},i)=>{
  const n=.84+.08*sin(i*1.47)
  stamp.position.set(x,-.11,z);stamp.rotation.y=.08*sin(i*2.4)
  stamp.scale.set(Math.abs(x)>63?.62:n,.65+.16*cos(i*1.7),z< -70?.62:n)
  stamp.updateMatrix();rim.setMatrixAt(i,stamp.matrix)
 })
 scene.add(rim)
}
