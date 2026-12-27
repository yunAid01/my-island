import * as T from 'three'
import {woodlandGeometry} from '../woodland.ts'
import {kit} from '../city-kit.ts'
import {finish,made} from '../city-finish.ts'
import {campusGround,campusBuilding,campusPath,campusPlaza} from '../../world/campus-pilot/layout.ts'
import {landscapeHeight} from './grounds.ts'
const rand=(i:number)=>{const x=Math.sin(i*91.7+23.5)*43758.5453;return x-Math.floor(x)}
type Plant={x:number;z:number;scale:number;kind:'maple'|'pine'|'birch'}
export function campusTrees(root:T.Object3D,low=false,avoid:(x:number,z:number)=>boolean=()=>false,height=landscapeHeight,forest=true){
 const plants:Plant[]=[]
 // Existing Blender tree models for the foreground promenade; background
 // canopy uses tiny abstract geometry, not hundreds of heavy tree copies.
 for(const s of [-1,1])for(let i=0;i<6;i++){
  const x=-13+s*8.6,z=25-i*15.1
  if(!campusBuilding(x,z,2.5)&&!avoid(x,z))plants.push({x,z,scale:.39+.08*rand(i+s*3),kind:i%3?'birch':'maple'})
 }
 for(const [x,z] of [[-44,19],[-26,17],[31,25],[37,7],[39,-8],[-50,-48],[55,-18],[7,26]] as const)if(!campusBuilding(x,z,2)&&!avoid(x,z))plants.push({x,z,scale:.43,kind:'maple'})
 const dummy=new T.Object3D(),colorMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.9})
 for(const kind of ['maple','pine','birch'] as const){
  const list=plants.filter(p=>p.kind===kind);if(!list.length)continue
  const shape=woodlandGeometry(kind)
  // woodlandGeometry returns a clone. Keep other islands' maple colours
  // intact; the campus reference's spring blossom palette is local only.
  if(kind==='maple'){
   const mask=shape.getAttribute('mapleFoliage'),colors=shape.getAttribute('color'),pink=new T.Color(0xf2b4c6)
   for(let i=0;i<colors.count;i++)if(mask.getX(i)>.5){
    const light=.70+.30*colors.getX(i);colors.setXYZ(i,pink.r*light,pink.g*light,pink.b*light)
   }
  }
  const mesh=new T.InstancedMesh(shape,colorMat,list.length)
  list.forEach((p,i)=>{dummy.position.set(p.x,campusGround(p.x,p.z),p.z);dummy.scale.setScalar(p.scale);dummy.rotation.y=rand(i*13)*6.28;dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)})
  mesh.name='campus-blender-'+kind;mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
 }
 const k=kit(),crown=new T.DodecahedronGeometry(1,0)
 const hillColors=[0x427743,0x528a4d,0x5d934f,0x3e7041,0x6d9c55]
 for(let i=0;i<(forest?(low?375:405):0);i++){
  const flank=i>=350,x=flank?(i%2?1:-1)*(61+32*rand(i+2)):-94+188*rand(i+2),z=flank?-73+103*rand(i*5+13):-58-79*rand(i*5+13)
  if(!flank&&z>-84&&Math.abs(x)<65||campusBuilding(x,z,3)||avoid(x,z))continue
  const y=height(x,z),h=3.0+2.7*rand(i+9),r=h*.66
  k.as(made.timber).cyl(0x766046,x,y+h*.42,z,.13,h*.84,7,.7)
  for(let j=0;j<(low||z<-105?2:3);j++){const a=j*2.4+i;k.as(made.leaves).geo(crown,hillColors[(i+j)%5]!,x+.46*r*Math.cos(a),y+h*.72+j*.23,z+.46*r*Math.sin(a),r*.74,r*.89,r*.75,a)}
 }
 // Smaller clipped campus hedge islands and flowers in open corners, never
 // across the main avenue, plaza, or building apron.
 for(let i=0;i<64;i++){
  const x=-59+118*rand(333+i*2),z=-77+112*rand(i*7+21)
  if(avoid(x,z)||campusBuilding(x,z,2.5)||campusPath(x,z)||Math.abs(x-campusPlaza.x)<20&&Math.abs(z-campusPlaza.z)<14)continue
  const y=forest?campusGround(x,z):height(x,z)
  k.as(made.timber).cyl(0x846044,x,y+.75,z,.10,1.5,7,.73)
  for(let j=0;j<3;j++)k.as(made.leaves).geo(crown,hillColors[(i+j)%5]!,x+.45*Math.sin(j*2.4),y+1.55+j*.1,z+.45*Math.cos(j*2.4),.66,.74,.68,i+j)
 }
 crown.dispose()
 root.add(k.mesh('campus-low-detail-forest',finish(new T.MeshStandardMaterial({vertexColors:true,roughness:.91}),false)))
}
