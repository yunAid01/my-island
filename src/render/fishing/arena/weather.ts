import * as T from 'three'
import type {Region} from '../../../world/land/terrain.ts'

// The island's own weather, seen from the landing: showers, snow, leaves and
// embers. One draw, and nothing at all where the sky is clear.
type Fall={color:number,size:number,speed:number,sway:number,count:number,streak:number}
const falls:Partial<Record<Region,Fall>>={
 home:{color:0xffffff,size:.05,speed:1.1,sway:.6,count:150,streak:1},
 ice:{color:0xffffff,size:.06,speed:1.5,sway:.9,count:240,streak:1},
 amazon:{color:0xd8f4ff,size:.016,speed:13,sway:0,count:300,streak:24},
 squirrel:{color:0xe8873c,size:.09,speed:.9,sway:1.4,count:46,streak:.35},
 lava:{color:0xffa63d,size:.045,speed:-1,sway:.5,count:70,streak:1}
}
const high=11,wide=26,deep=24
export function arenaWeather(scene:T.Scene,region:Region){
 const fall=falls[region]
 if(!fall)return ()=>{}
 const still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches
 const mesh=new T.InstancedMesh(new T.OctahedronGeometry(1,0),new T.MeshBasicMaterial({color:fall.color,transparent:true,opacity:.8,depthWrite:false}),fall.count),at=new T.Object3D()
 mesh.name='arena-weather';mesh.frustumCulled=false;mesh.renderOrder=5;scene.add(mesh)
 const rand=(i:number)=>{const v=Math.sin(i*127.1)*43758.54;return v-Math.floor(v)}
 // `strength` 0..1 is how hard it is coming down right now.
 return (t:number,strength:number)=>{
  mesh.count=Math.round(fall.count*strength*(still?.4:1));mesh.visible=mesh.count>0
  if(!mesh.visible)return
  const pace=still?.25:1
  for(let i=0;i<mesh.count;i++){
   const u=(((rand(i+7)+t*pace*fall.speed*(.8+.4*rand(i+31))/high)%1)+1)%1
   at.position.set((rand(i)-.5)*wide+fall.sway*Math.sin(t*pace+i),high*(1-u),3-deep*rand(i+91)+fall.sway*.5*Math.cos(t*pace*.8+i))
   at.scale.set(fall.size,fall.size*fall.streak,fall.size);at.rotation.set(0,i,fall.streak<1?t*pace+i:0)
   at.updateMatrix();mesh.setMatrixAt(i,at.matrix)
  }
  mesh.instanceMatrix.needsUpdate=true
 }
}
