import * as T from 'three'
import {gardenBeds,gardenConnectorArea,gardenLand,gardenLandRadius,gardenSite} from '../../world/park/park-garden-district.ts'
import {groundBloom} from './gardens/flowers.ts'
import {hedgeGeometry} from './gardens/hedges.ts'
import {parkPaving} from './park-paths.ts'
import {kerbGeometry} from '../stone-path/stone-path.ts'
import {tuft} from '../land/wild-grass.ts'

const pi=Math.PI
// Planting for the open lawn, heaviest at the shore. Shrubs and field stones stay
// outside the walking limit; everything inside it is ankle-high groundcover.
type Drift=readonly [number,number,number,number]
const lawnDrifts:Drift[]=[[96.4,-14.6,1.9,2.1],[109.6,-13.2,1.8,2.6],[97.2,-6.6,1.7,2.3],[108.7,-6.4,1.7,2.3],[90,-9.6,3.9,1.7],
 [84.3,-9,2.3,3.6],[114.6,-7.6,2.7,3.4],[116.4,1.6,2,3.6],[84.6,6.6,2.2,2.4],[98.8,8.6,1.6,2.6],[103,-19.6,3.1,2.3],[99,14.2,3.2,1.6],[110.6,3.6,2.4,1.5]]
const lawnClear=(x:number,z:number,pad=.4)=>parkPaving(x,z)>pad&&!gardenConnectorArea(x,z,.8)&&
 !(Math.abs(x-gardenSite.x)<3.6+pad&&Math.abs(z-gardenSite.z)<3.6+pad)&&!gardenBeds.some(b=>Math.abs(x-b.x)<b.w/2+pad*.6&&Math.abs(z-b.z)<b.d/2+pad*.6)
export function lawnPlanting(scene:T.Scene){
 const {x,z,rx,rz}=gardenLand,stamp=new T.Object3D()
 type Spot={x:number,y:number,z:number,turn:number,w:number,h:number,d:number,color:number}
 const lay=(name:string,geometry:T.BufferGeometry,material:T.Material|T.Material[],spots:Spot[],shadow=false)=>{
  const mesh=new T.InstancedMesh(geometry,material,spots.length),tint=new T.Color()
  mesh.name=name;mesh.castShadow=shadow;mesh.receiveShadow=true
  spots.forEach((s,i)=>{
   stamp.position.set(s.x,s.y,s.z);stamp.rotation.set(0,s.turn,0);stamp.scale.set(s.w,s.h,s.d);stamp.updateMatrix()
   mesh.setMatrixAt(i,stamp.matrix);mesh.setColorAt(i,tint.setHex(s.color))
  })
  scene.add(mesh)
 }
 const hedges:Spot[]=[],stones:Spot[]=[],grass:Spot[]=[],blooms:[Spot[],Spot[]]=[[],[]]
 const put=(list:Spot[],px:number,pz:number,i:number,size:number,color:number,h=size,y=-.09)=>list.push({x:px,y,z:pz,turn:i*2.4,w:size,h,d:size,color})
 for(let i=0;i<104;i++){
  // Clumps of shrub with gaps between them keep the sea in view.
  const a=i*pi*2/104,wave=Math.sin(a*7+.6)+.5*Math.sin(a*3),k=.972,px=x+Math.cos(a)*rx*k,pz=z+Math.sin(a)*rz*k
  if(gardenConnectorArea(px,pz,1.2))continue
  if(wave>-.15)put(hedges,px,pz,i,.6+.09*Math.sin(i*1.7),[0xffffff,0xeaf5d8,0xf8ffe6][i%3]!,.5+.16*Math.sin(i*2.3)+.14*wave)
  else if(i%2)stones.push({x:px,y:-.1,z:pz,turn:i,w:.75+.2*Math.sin(i*3),h:.3+.1*Math.sin(i),d:.6,color:[0xd8c9a8,0xc9c4ae,0xe6d5b2][i%3]!})
  for(let j=0;j<3;j++){
   const r=.9-.035*j-.02*Math.sin(i*3.1+j),b=a+.02*Math.sin(i*5+j*2)
   const u=x+Math.cos(b)*rx*r,v=z+Math.sin(b)*rz*r
   if(lawnClear(u,v))put(grass,u,v,i*3+j,1.05-.17*j+.2*Math.sin(i*1.3+j),[0xe9ffe0,0xfff6cf,0xd9f3d0][(i+j)%3]!)
  }
 }
 lawnDrifts.forEach(([dx,dz,w,d],n)=>{
  const count=Math.floor(w*d*7.6)
  for(let j=0;j<count;j++){
   const a=j*2.39996+n,r=Math.sqrt((j+.5)/count),px=dx+Math.cos(a)*w*r,pz=dz+Math.sin(a)*d*r
   if(!lawnClear(px,pz)||gardenLandRadius(px,pz)>.93)continue
   if(j%6===5)put(grass,px,pz,j,.8+.2*Math.sin(j),0xf0ffd9)
   else{const pink=(n+(j%4===0?1:0))%2;put(blooms[pink]!,px,pz,j,.84+.2*Math.sin(j*1.9+n),pink?[0xfff3ff,0xffd4be,0xe2d9ff][j%3]!:[0xffffff,0xffe4a2,0xf0e9b9][j%3]!,undefined,-.1)}
  }
 })
 // Reuse the three existing low foliage batches to connect the isolated
 // flower drifts. These small pockets are set back from stones and beds,
 // and the central promenade and open vista remain unplanted.
 const pockets:Drift[]=[
  [88,-4.3,1.2,.9],[94,-6,1.15,.9],[104,-16,1.15,1.1],
  [114,-2,1.25,.9],[107,2.1,1.2,.95],[103,1.5,.9,.8],
  [93,3.9,1.05,.85],[112,10.2,1.1,.85],[97,-22,1.25,.85]
 ]
 for(const [n,[cx,cz,w,d]] of pockets.entries()){
  for(let j=0;j<10;j++){
   const a=j*2.39996+n*.8,r=Math.sqrt((j+.5)/10),px=cx+Math.cos(a)*w*r,pz=cz+Math.sin(a)*d*r
   if(!lawnClear(px,pz,.7)||gardenLandRadius(px,pz)>.93)continue
   if([grass,...blooms].some(list=>list.some(s=>Math.hypot(s.x-px,s.z-pz)<.29)))continue
   if(j%3===0)put(grass,px,pz,j+n*10,1.03+.1*Math.sin(j),0xe9f5d6,.54,-.09)
   else{
    const kind=n%2
    put(blooms[kind]!,px,pz,j+n*10,.98+.16*Math.cos(j*2.4),kind?0xffe9d4:0xfff5e7,undefined,-.1)
   }
  }
 }
 const green=()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.94,side:T.DoubleSide})
 lay('pavilion-hedges',hedgeGeometry(),green(),hedges,true)
 lay('pavilion-stones',kerbGeometry(),new T.MeshStandardMaterial({roughness:.9}),stones,true)
 lay('pavilion-grass',tuft('sedge'),green(),grass)
 blooms.forEach((spots,kind)=>{const model=groundBloom(kind===1);lay('pavilion-blooms-'+kind,model.geometry,model.material,spots)})
}


