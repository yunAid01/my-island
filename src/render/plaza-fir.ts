import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {nearNursery} from '../world/boksul-yard.ts'
import {plazaTree} from '../world/walk.ts'
import {rise,span} from '../world/harbor.ts'
import {sunlight} from '../world/sunlight.ts'
import {atelierGeometry} from './atelier.ts'
import {group} from './toys.ts'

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
 // Only cut out the portion of a branch between the walker and the lens.
 // In camera space the hole has the same size as the walker at every zoom.
 function windowed<M extends T.Material>(m:M){
  m.userData.clearance=clearance
  m.customProgramCacheKey=()=>'fir-window'
  m.onBeforeCompile=s=>{
   s.uniforms.firCut=clearance
   s.uniforms.firPersp=persp
   s.uniforms.firEye=eye
   s.vertexShader='varying vec3 firPos;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n firPos=mvPosition.xyz;')
   s.fragmentShader='uniform float firCut,firPersp;uniform vec3 firEye;varying vec3 firPos;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`
     #include <clipping_planes_fragment>
     if(firCut>0.0 && firPos.z>firEye.z+.14){
       float ratio=firPersp>.5?firEye.z/min(-.01,firPos.z):1.0;
       vec2 q=(firPos.xy*ratio-firEye.xy)*vec2(.90,.8);
       float keep=smoothstep(1.38,2.2,length(q));
       if(keep<=fract(dot(floor(gl_FragCoord.xy),vec2(.754877666,.569840296)))) discard;
     }
   `)
  }
  return m
 }
 const velvet=windowed(new T.MeshStandardMaterial({vertexColors:true,roughness:.78}))
 const gold=windowed(new T.MeshStandardMaterial({color:0xf7b843,metalness:.26,roughness:.42}))
 const filament=windowed(new T.MeshBasicMaterial())
 const glow=windowed(new T.MeshBasicMaterial({transparent:true,opacity:.12,blending:T.AdditiveBlending,depthWrite:false}))
 const top=windowed(new T.MeshStandardMaterial({vertexColors:true,emissive:0xffae24,emissiveIntensity:.34,roughness:.38,metalness:.14}))
 const trunk=new T.Mesh(atelierGeometry('trunk'),velvet)
 trunk.name='fir-trunk'
 trunk.castShadow=trunk.receiveShadow=true
 const star=new T.Mesh(atelierGeometry('finial'),top)
 star.position.y=16.92
 star.name='fir-star'
 root.add(trunk,star)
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
 copies('fir-boughs',atelierGeometry('spray'),velvet,branches,true)
 copies('fir-bells',atelierGeometry('ribbon'),velvet,bows)
 copies('fir-ornaments',atelierGeometry('bauble'),velvet,baubles)
 const wire=new T.Mesh(mergeGeometries(lines),gold)
 lines.forEach(g=>g.dispose())
 root.add(wire)
 // Unlit glass shows only its outline, so the bulbs need a rounder one than
 // their faint evening halos.
 const lamps=copies('fir-bulbs',new T.IcosahedronGeometry(1,2),filament,lights)
 const halos=copies('fir-aureoles',new T.IcosahedronGeometry(1,1),glow,lights.map(p=>({...p,w:p.w*2.3,h:p.h*2.3,d:p.d*2.3})))
 const hues=lights.map(p=>new T.Color(p.tint!)),colour=new T.Color()
 let last=-1
 return {
  frame(camera:T.Camera,walker:T.Vector3|undefined,time:number,epochMs=Date.now()){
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
   glow.opacity=.21*dusk
   hues.forEach((col,i)=>lamps.setColorAt(i,colour.copy(col).multiplyScalar(1.25+.41*sin(time*2.3+i*1.84)+dusk*.61)))
   lamps.instanceColor!.needsUpdate=true
  }
 }
}
