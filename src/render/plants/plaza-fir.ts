import {islandNow} from '../../island-time.ts'
import {firWindow} from './fir-window.ts'
import {bulbGlass,firBough,softHalo,treeGrate} from './fir-model.ts'
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {nearNursery} from '../../world/homes/boksul-yard.ts'
import {plazaTree} from '../../world/land/walk.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import {sunlight} from '../../world/sky/sunlight.ts'
import {atelierGeometry} from '../atelier/atelier.ts'
import {group} from '../pets/toys.ts'

const {sin,cos,PI}=Math
const tau=PI*2
const base=new T.Vector3(plazaTree.x,0,plazaTree.z)
const ring=(a:number,h:number,r:number)=>new T.Vector3(sin(a)*r,h,cos(a)*r)
/** Only remove the giant foreground fir when it obscures a nursery visit. */
export function firBlocksNursery(camera:T.Vector3,walker:T.Vector3){
 if(!nearNursery(walker.x,walker.z))return false
 const dx=camera.x-walker.x,dz=camera.z-walker.z
 const length=dx*dx+dz*dz
 if(length<.01)return false
 const t=T.MathUtils.clamp(((base.x-walker.x)*dx+(base.z-walker.z)*dz)/length,0,1)
 const h=walker.y+1.15+t*(camera.y-walker.y-1.15)
 return Math.hypot(walker.x+t*dx-base.x,walker.z+t*dz-base.z)<10.5&&h<20&&h>-.5
}
const firCenter=new T.Vector3(),firEye=new T.Vector3(),firDir=new T.Vector3(),camPos=new T.Vector3()
export function frameFir(lens:T.PerspectiveCamera,walker:T.Vector3,amount:number){
 firCenter.set(base.x,base.y+7.4,base.z)
 const reach=Math.max(32,18.4/lens.aspect)
 firEye.set(0,.23,1).normalize().multiplyScalar(reach).add(firCenter)
 lens.position.lerp(firEye,amount)
 lens.getWorldDirection(firDir).multiplyScalar(lens.position.distanceTo(walker)).add(lens.position)
 lens.lookAt(firDir.lerp(firCenter,amount))
}

export function plazaFir(parent:T.Object3D){
 const root=group(parent,plazaTree.x/span,0,plazaTree.z/span)
 root.name='plaza-fir'
 root.scale.set(1/span,1/rise,1/span)
 const clearance={value:0},persp={value:0},eye={value:new T.Vector3()}
 const windowed=firWindow(clearance,persp,eye)
 const velvet=windowed(new T.MeshStandardMaterial({vertexColors:true,roughness:.78}))
 const gold=windowed(new T.MeshStandardMaterial({color:0xf7b843,metalness:.26,roughness:.42}))
 const filament=windowed(new T.MeshBasicMaterial({vertexColors:true}))
 const glow=windowed(new T.MeshBasicMaterial({transparent:true,vertexColors:true,opacity:.12,blending:T.AdditiveBlending,depthWrite:false}))
 const top=windowed(new T.MeshStandardMaterial({vertexColors:true,emissive:0xffae24,emissiveIntensity:.34,roughness:.38,metalness:.14}))
 const trunk=new T.Mesh(atelierGeometry('trunk'),velvet)
 trunk.name='fir-trunk'
 trunk.castShadow=trunk.receiveShadow=true
 const star=new T.Mesh(atelierGeometry('finial'),top)
 star.position.y=16.92
 star.name='fir-star'
 root.add(trunk,star,treeGrate(velvet))
 type Piece={at:T.Vector3,yaw:number,w:number,h:number,d:number,tint?:number}
 function copies(name:string,g:T.BufferGeometry,m:T.Material,parts:Piece[],shadow=false){
  const set=new T.InstancedMesh(g,m,parts.length),pose=new T.Object3D()
  set.name=name
  set.castShadow=set.receiveShadow=shadow
  parts.forEach(({at,yaw,w,h,d,tint},i)=>{
   pose.position.copy(at);pose.rotation.y=yaw;pose.scale.set(w,h,d);pose.updateMatrix()
   set.setMatrixAt(i,pose.matrix)
   if(tint!==undefined)set.setColorAt(i,new T.Color(tint))
  })
  root.add(set)
  return set
 }
 const branches:Piece[]=[],bows:Piece[]=[],baubles:Piece[]=[],lights:Piece[]=[]
 const lines:T.BufferGeometry[]=[]
 const radii=[5.65,5.06,4.46,3.89,3.21,2.54,1.83,1.13]
 const bulbs=[0xffe58f,0xff714f,0xfff4bf,0x85ffed,0xffc040]
 radii.forEach((r,i)=>{
  const y=3.38+i*1.63,step=tau/(16-i),turn=i*.47
  const h=i===7?1.49:i===6?2.05:2.48
  for(let j=0;j<16-i;j++){
   const a=j*step+turn
   branches.push({at:ring(a,y+.072*sin(7*a),0),yaw:a,w:1.36*r*Math.tan(step*.5),h,d:r*(1+.018*cos(a*5)),
    tint:[0xd7f1ff,0xfffdef,0xdcffea,0xffffff][(i+j)%4]!})
   if(i<7){
    const bow=j%4===0,k=(bow?.98:1.08)*(1-.054*i)
    ;(bow?bows:baubles).push({at:ring(a,y+(bow?.11:-.105),r*1.012),yaw:a,w:k,h:k,d:k})
   }
  }
  // Each strand sags between the bows and follows the narrowing slope.
  const loops=8-Math.floor(i/1.7),count=4*loops
  const strand=(a:number)=>{
   const dy=.54+.263*cos(loops*(a-turn))
   return ring(a,y+dy,r+.195-.44*dy)
  }
  const path=Array.from({length:count*2},(_,j)=>strand(j*tau/(count*2)))
  lines.push(new T.TubeGeometry(new T.CatmullRomCurve3(path,true),count*2,.039,5,true))
  for(let j=0;j<count;j++){
   const k=i<4?.135:.11
   const a=tau*j/count
   lights.push({at:strand(a),yaw:a,w:k,h:k*1.14,d:k,tint:bulbs[(j+2*i)%bulbs.length]!})
  }
 })
 copies('fir-boughs',firBough(),velvet,branches,true)
 copies('fir-bells',atelierGeometry('ribbon'),velvet,bows)
 copies('fir-ornaments',atelierGeometry('bauble'),velvet,baubles)
 const wire=new T.Mesh(mergeGeometries(lines),gold)
 lines.forEach(g=>g.dispose())
 root.add(wire)
 const lamps=copies('fir-bulbs',bulbGlass(),filament,lights)
 const halos=copies('fir-aureoles',softHalo(),glow,lights.map(p=>({...p,w:p.w*2.85,h:p.h*2.85,d:p.d*2.85})))
 const hues=lights.map(p=>new T.Color(p.tint!)),colour=new T.Color()
 let last=-1
 return {
  frame(camera:T.Camera,walker:T.Vector3|undefined,time:number,epochMs=islandNow()){
   root.visible=!walker||!firBlocksNursery(camera.getWorldPosition(camPos),walker)
   clearance.value=0
   if(!root.visible)return
   if(walker&&walker.distanceToSquared(base)<42**2){
    camera.updateMatrixWorld()
    eye.value.copy(walker)
    eye.value.y+=1.15
    eye.value.applyMatrix4(camera.matrixWorldInverse)
    persp.value=camera instanceof T.PerspectiveCamera?1:0
    clearance.value=1
   }
   const tick=Math.floor(time*12)
   if(last===tick)return
   last=tick
   const {hour}=sunlight(epochMs)
   const dusk=T.MathUtils.smoothstep(Math.abs(hour-12),4.2,7.5)
   star.rotation.y=.17*sin(time*.64)
   top.emissiveIntensity=.26+.4*dusk+.075*sin(time*2.2)
   halos.visible=dusk>.01
   glow.opacity=.38*dusk
   hues.forEach((col,i)=>lamps.setColorAt(i,colour.copy(col).multiplyScalar(1.25+.41*sin(time*2.3+i*1.84)+dusk*.61)))
   lamps.instanceColor!.needsUpdate=true
  }
 }
}
