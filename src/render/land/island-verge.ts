import * as T from 'three'
import {finish,type Slow} from '../../world/slow-work.ts'
import type {IslandId} from '../../world/land/islands.ts'
import {islandVerge,laneAt} from '../../world/land/island-verge.ts'
import {lavaFlow} from '../../world/land/lava-flow.ts'
import {lavaCrossings} from './lava-bridge.ts'
import {islandPaths} from '../../world/land/island-paths.ts'
import {steppingStones} from '../../world/land/stepping-stones.ts'
import {islandTrees} from '../../world/land/island-trees.ts'
import {outerVerge} from '../../world/expedition/planting.ts'
import {harbor,rise,span} from '../../world/harbor/harbor.ts'
import {trailExtent} from '../../world/land/scale.ts'
import {footing} from './footing.ts'
import {sceneryBatch} from '../draw/scenery-pass.ts'
import {loafGeometry,kerbs,layPath} from '../stone-path/stone-path.ts'
import {group} from '../pets/toys.ts'
import {coastRockBatch} from '../expedition/coast-rocks.ts'
import {vergePlant} from './verge-plants.ts'

// Kerb stones in the rock of each island, three tones that never repeat evenly.
const stones:Record<IslandId,readonly number[]>={
 lava:[0x6b4a55,0x805a60,0x573c49],sky:[0xfff3d8,0xf3e3f2,0xffe7bd],ice:[0xe6f4fb,0xc6dceb,0xf7fdff],
 amazon:[0xc9b684,0xb3a878,0xdccb98],deep:[0xb9e6da,0xe7cfd9,0x9fd2cf],desert:[0xe9b886,0xf6d2a0,0xd59c70],
 moon:[0xa39bd2,0xbdb6e6,0x8f88c4],squirrel:[0xd9a56c,0xc98f58,0xeac08c]
}
type Plot={x:number,z:number}
// Per-kind triangle cap, even at the widest camera: preserve the first path-edge accents, sample the remaining drifts.
const plantBudget=[16000,12000,17000,8000,5000] as const
function withinBudget<T>(list:T[],limit:number){
 if(list.length<=limit)return list
 const priority=Math.max(1,Math.floor(limit*.62)),rest=limit-priority
 return [...list.slice(0,priority),...Array.from({length:rest},(_,i)=>list[priority+Math.floor((i+.5)*(list.length-priority)/rest)]!)]
}
export const islandVerge3d=(parent:T.Object3D,id:IslandId,seed:number)=>finish(planting(parent,id,seed))
export type Verge=ReturnType<typeof islandVerge3d>
/** The same planting in small steps, for an island that is built between frames. */
export function* planting(parent:T.Object3D,id:IslandId,seed:number):Slow<{frame:(t:number)=>void,clear:(plots:readonly Plot[])=>void}>{
 const root=group(parent),time={value:0},floor=footing(id,seed)
 root.name='island-verge'
 root.scale.set(1/span,1/rise,1/span)
 const obj=new T.Object3D(),up=new T.Vector3(0,1,0),slope=new T.Vector3(),turn=new T.Quaternion(),tint=new T.Color()
 const stand=(x:number,z:number,yaw:number,lean:number)=>{
  slope.set(floor(x-.3,z)-floor(x+.3,z),.6,floor(x,z-.3)-floor(x,z+.3)).normalize().lerp(up,1-lean).normalize()
  obj.quaternion.setFromUnitVectors(up,slope).multiply(turn.setFromAxisAngle(up,yaw))
 }
 const plants=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide})
 plants.name='verge plants'
 plants.customProgramCacheKey=()=>'island-verge-v1-'+id
 plants.onBeforeCompile=shader=>{
  shader.uniforms.windTime=time
  shader.vertexShader='uniform float windTime;attribute float flex,glow;varying float vGlow;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vGlow=glow;
   vec2 root=instanceMatrix[3].xz;
   float phase=dot(root,vec2(.29,.17))-windTime*${id==='deep'?'1.1':'2.1'};
   float sway=flex*(.16+.2*sin(phase)+.09*sin(phase*2.7+root.x));
   transformed.x+=sway;transformed.z+=.45*sway;
  `)
  // Both faces of a leaf take the light of its upper side.
  shader.fragmentShader='varying float vGlow;\n'+shader.fragmentShader
   .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n   normal=normalize(vNormal);')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n   totalEmissiveRadiance+=vColor.rgb*(vGlow+.06);')
 }
 function instances(name:string,geo:T.BufferGeometry,material:T.Material,count:number){
  const mesh=new T.InstancedMesh(geo,material,count)
  mesh.name=name;mesh.userData.owned=true;mesh.receiveShadow=true
  sceneryBatch(mesh);root.add(mesh)
  return mesh
 }
 const lane=laneAt(id,seed),{lots}=islandPaths(id,seed),sprigs=islandVerge(id,seed);yield
 const outer=outerVerge(id,seed,islandTrees(id,seed)).filter(p=>lane(p.x,p.z)<.04&&!(id==='lava'&&lavaFlow(seed,p.x,p.z,lots)>-.16)&&!lots.some(l=>Math.abs(p.x-l.x)<l.w+.45&&Math.abs(p.z-l.z)<l.d+.6)),beds:{mesh:T.InstancedMesh,at:Plot[],home:T.Matrix4[]}[]=[]
 for(const kind of [0,1,2,3,4] as const){
  const geo=vergePlant(id,kind),triangles=geo.index!.count/3
  // The outer land shares the cap, so a larger island costs no more to draw.
  const share=(all:typeof sprigs,part:number)=>withinBudget(all.filter(p=>p.kind===kind),Math.max(1,Math.floor(plantBudget[kind]*part/triangles)))
  const list=[...share(sprigs,.75),...share(outer,.25)]
  if(!list.length){geo.dispose();continue}
  const mesh=instances('verge-'+kind,geo,plants,list.length),home:T.Matrix4[]=[]
  list.forEach((p,i)=>{
   obj.position.set(p.x,floor(p.x,p.z)-.015,p.z);stand(p.x,p.z,p.turn,kind===4?1:.45);obj.scale.setScalar(p.size*1.18);obj.updateMatrix()
   home.push(obj.matrix.clone());mesh.setMatrixAt(i,obj.matrix)
   mesh.setColorAt(i,tint.setRGB(.93+.12*Math.sin(p.x*.4),.95+.07*Math.cos(p.z*.5),.93+.09*Math.sin(p.z*.3+p.x*.2)))
  })
  beds.push({mesh,at:list,home});yield
 }
 // Kerb stones follow the painted edge of the same lane mask as the ground.
 const half=trailExtent*.47,port=harbor(id,seed)
 const rim=layPath((x,z)=>(.2-lane(x,z))*1.88,{x0:-half,x1:half,z0:-half,z1:half},.5,()=>false).loops
 yield
 const slabs=id==='lava'?lavaCrossings(seed).flat():[]
 const edge=kerbs(rim,1.1).filter(k=>{
  if(slabs.some(p=>(p.x-k.x)**2+(p.z-k.z)**2<1.9))return false
  const y=floor(k.x,k.z)
  if(!Number.isFinite(y)||id!=='deep'&&y<-.27*rise||Math.abs(k.x-port.x)<1.5&&k.z>port.start-.8)return false
  // Steep banks, bridges and lava crossings keep the painted edge alone.
  return [[.5,0],[-.5,0],[0,.5],[0,-.5]].every(([a,b])=>Math.abs(floor(k.x+a!,k.z+b!)-y)<.46)
 })
 const flags=steppingStones(id,seed)
 const kerb=instances('verge-kerbs',loafGeometry(),new T.MeshStandardMaterial({roughness:.9}),edge.length+flags.length)
 edge.forEach((k,i)=>{
  obj.position.set(k.x,floor(k.x,k.z)-.03,k.z);stand(k.x,k.z,-k.yaw,1)
  obj.scale.set(k.length*.95,.13+.025*Math.sin(i*2.7),.25+.025*Math.sin(i*1.9));obj.updateMatrix()
  kerb.setMatrixAt(i,obj.matrix)
  kerb.setColorAt(i,tint.setHex(stones[id][(i*i+i*7)%3]!).multiplyScalar(.95+.08*Math.sin(i*4.1)))
 })
 // Stepping stones share the batch: broad, flat and a hand's breadth proud of the grass.
 flags.forEach((s,k)=>{
  const i=edge.length+k
  obj.position.set(s.x,floor(s.x,s.z)-.04,s.z);stand(s.x,s.z,s.turn,1);obj.scale.set(s.size,.13,s.size*.8);obj.updateMatrix()
  kerb.setMatrixAt(i,obj.matrix);kerb.setColorAt(i,tint.setHex(stones[id][k%3]!).multiplyScalar(.97+.07*Math.sin(k*2.3)))
 })
 yield
 coastRockBatch(root,id,seed)
 const none=new T.Matrix4().makeScale(0,0,0)
 let tilled=''
 return {
  frame(t:number){time.value=t},
  // A bed dug by the player replaces whatever was growing there.
  clear(plots:readonly Plot[]){
   const key=plots.map(p=>p.x+','+p.z).join()
   if(key===tilled)return
   tilled=key
   for(const {mesh,at,home} of beds){
    at.forEach((p,i)=>mesh.setMatrixAt(i,plots.some(q=>Math.abs(p.x-q.x)<1.25&&Math.abs(p.z-q.z)<1.25)?none:home[i]!))
    mesh.instanceMatrix.needsUpdate=true
   }
  }
 }
}
