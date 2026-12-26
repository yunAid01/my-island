import {DodecahedronGeometry,InstancedMesh,Matrix4,MeshStandardMaterial,type Group} from 'three'

const bead=new DodecahedronGeometry(1,0)
const finish=new MeshStandardMaterial({color:0x9cdeee,roughness:.57})
const soilY=.18,bedZ=1.34
// One tiny shared contact burst, evaluated from the same action age on all clients.
// These droplets start at the actual landing locations of the existing water arc.
export function wateringContact(root:Group,times:readonly {time:number}[]){
 const burst=new InstancedMesh(bead,finish,6),matrix=new Matrix4()
 burst.name='watering-contact-splash';burst.frustumCulled=false;burst.visible=false;root.add(burst)
 return (watering:boolean,t:number)=>{
  let count=0
  if(watering)for(const i of [0,5,10,14,18]){
   const u=(t-times[i]!.time-.3)/.14
   if(u<0||u>=1)continue
   const spread=i===0?0:.401,x=spread*Math.sin(i*3.82),z=bedZ+spread*Math.cos(i*2.4)
   for(const side of [-1,1]){
    const a=i*2.4+side*1.3,r=.075*u,k=.022*(1-u)
    matrix.makeScale(k,k*1.32,k).setPosition(x+r*Math.sin(a),soilY+.36*u*(1-u)+k,z+r*Math.cos(a))
    burst.setMatrixAt(count++,matrix)
   }
  }
  burst.count=count;burst.visible=count!==0
  if(count)burst.instanceMatrix.needsUpdate=true
 }
}
