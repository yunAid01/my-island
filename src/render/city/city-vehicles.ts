import * as T from 'three'
import {lightsUp,poolMaterial} from '../sky/nightfall.ts'
import {cityFleet,vehicleAt,vehicleSize,type VehicleKind,type VehicleState} from '../../world/city/city-traffic.ts'
import {gravity} from '../../world/city/city-physics.ts'
import {vehicleModel,wheelGeometry} from './city-vehicle-models.ts'
export {vehicleModel,wheelGeometry}

// 미래도시 street traffic and the visitor's own vehicles: one instanced mesh per
// model plus one for all wheels, so a full street costs about a dozen draw calls.
const {PI,atan,atan2,abs,max,min}=Math

// Paint comes from the instance colour where the vertex is marked as paint;
// lamps glow (daytime running lights, tail lights, brighter when braking).
// After dark the head and tail lamps burn brighter (uNight, set by nightGlow).
const fleetNight={value:0}
export function fleetMaterial(){
 const m=lightsUp(new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.18}),{uniform:fleetNight})
 m.onBeforeCompile=s=>{
  s.uniforms.uNight=fleetNight
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float paint;attribute float glow;attribute vec3 brake;varying float vGlow;varying float vSee;uniform float uNight;')
   .replace('#include <color_vertex>','vColor=color;\n#ifdef USE_INSTANCING_COLOR\nvColor*=mix(vec3(1.),instanceColor,paint);\n#endif\nvSee=glow>4.5?brake.z:0.;vGlow=glow<.5||glow>4.5?0.:glow<1.5?.9*(1.+1.6*uNight):glow<2.5?(.35+brake.x*1.6)*(1.+1.1*uNight):abs(brake.y-glow+2.)<.5?2.6+uNight:.12;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vGlow;varying float vSee;')
   .replace('#include <color_fragment>','#include <color_fragment>\nif(vSee>.5&&mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<.5)discard;')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*vGlow;')
 }
 m.customProgramCacheKey=()=>'city-fleet'
 return m
}

const paints:Record<VehicleKind,number[]>={
 compact:[0x7fd0bd,0xffd36e,0xf6a5a0,0x9cc3ee],suv:[0x4f8f7d,0xf2ede0,0xd9824f,0x5f7fa8],sports:[0xf0503f],taxi:[0xffa63d],
 police:[0xf8f7f2],fire:[0xe33e35],ambulance:[0xfffaf0],courier:[0xe8453c,0x4a90c2],moto:[0xe8453c],tank:[0x87b481],bus:[0x4a8fe0]
}
// A player's own vehicle is one more row in the same instanced fleet.
export type RideState=VehicleState&{y?:number,air?:boolean,rise?:number,siren?:boolean,see?:boolean}

export type CityFleet=ReturnType<typeof cityFleetView>
export function cityFleetView(scene:T.Object3D,rides:readonly VehicleKind[]=[]){
 const root=new T.Group();root.name='city-fleet';scene.add(root)
 const fleet=[...cityFleet.map(v=>v.kind),...rides],total=fleet.length
 const material=fleetMaterial(),kinds=[...new Set(fleet)]
 const models=new Map(kinds.map(k=>{
  const spec=vehicleModel(k),ids=fleet.flatMap((v,i)=>v===k?[i]:[])
  spec.geometry.setAttribute('brake',new T.InstancedBufferAttribute(new Float32Array(ids.length*3),3))
  const mesh=new T.InstancedMesh(spec.geometry,material,ids.length)
  mesh.name='city-fleet-'+k;mesh.castShadow=true;mesh.frustumCulled=false
  const colors=ids.map((_,n)=>new T.Color(paints[k][n%paints[k].length]!))
  colors.forEach((c,n)=>mesh.setColorAt(n,c))
  root.add(mesh)
  return [k,{...spec,ids,mesh,colors}]
 }))
 const wheels=new T.InstancedMesh(wheelGeometry(),material,total*4)
 wheels.geometry.setAttribute('brake',new T.InstancedBufferAttribute(new Float32Array(total*12),3))
 wheels.name='city-fleet-wheels';wheels.castShadow=true;wheels.frustumCulled=false;root.add(wheels)
 // Soft contact shade under each vehicle (shadow maps are off on low-spec phones).
 const shadeGeo=new T.PlaneGeometry(1,1,6,6);shadeGeo.rotateX(-PI/2)
 const alpha=new Float32Array(shadeGeo.getAttribute('position').count*4),pos=shadeGeo.getAttribute('position')
 for(let i=0;i<pos.count;i++){const d=Math.max(Math.abs(pos.getX(i))*2,Math.abs(pos.getZ(i))*2);alpha.set([1,1,1,Math.max(0,1-d**3)*.5],i*4)}
 shadeGeo.setAttribute('color',new T.BufferAttribute(alpha,4))
 const shade=new T.InstancedMesh(shadeGeo,new T.MeshBasicMaterial({color:0x2c2620,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),total)
 shade.name='city-fleet-shade';shade.renderOrder=1;shade.frustumCulled=false;root.add(shade)
 // Headlight throw on the road ahead, only after dark.
 const beamGeo=new T.PlaneGeometry(1,1);beamGeo.rotateX(-PI/2)
 const beams=new T.InstancedMesh(beamGeo,poolMaterial(0xfff0cc,.34),total)
 beams.name='city-fleet-beams';beams.visible=false;beams.renderOrder=2;beams.frustumCulled=false;root.add(beams)
 const body=new T.Matrix4(),part=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ'),v=new T.Vector3(),one=new T.Vector3(1,1,1),at=new T.Vector3()
 // Every body sits on springs: weight shifts back under power, forward under
 // braking and out of a bend; a landing squashes them and they swing back.
 const spring=()=>({at:new Float32Array(total),v:new Float32Array(total)}),pitch=spring(),roll=spring(),heave=spring()
 const settle=({at,v}:ReturnType<typeof spring>,i:number,to:number,dt:number,w:number)=>{for(let n=0;n<4;n++){const h=dt/4;v[i]=v[i]!+(w*w*(to-at[i]!)-.9*w*v[i]!)*h;at[i]=at[i]!+v[i]!*h}}
 const fell=new Float32Array(total),flew=new Uint8Array(total)
 let last=0
 function tick(t:number,live?:readonly VehicleState[],own:readonly RideState[]=[]){
  const dt=Math.min(.1,Math.max(0,t-last));last=t
  // Only vehicles out of the tunnels are drawn: they are packed to the
  // front of each instanced mesh and the draw count trimmed to match.
  const used=new Map([...models.keys()].map(k=>[k,0])),slot={wheel:0,shade:0,beam:0}
  fleet.forEach((kind,i)=>{
   const mine=i>=cityFleet.length,s:RideState|undefined=mine?own[i-cityFleet.length]:live?.[i]??vehicleAt(t,i),model=models.get(kind)!
   if(!s?.visible)return
   const n=used.get(kind)!,[length,width]=vehicleSize[kind],heavy=length>5.5,bike=model.track===0&&model.axles.length>0
   used.set(kind,n+1);model.mesh.setColorAt(n,model.colors[model.ids.indexOf(i)]!)
   const w=heavy?6:9,rise=s.rise??0,side=s.speed*s.speed*s.curve
   if(s.air){
    // Nothing to push against: it keeps the turn it had as the front wheels
    // dropped off the lip, nose slowly going down.
    if(!flew[i])pitch.v[i]=.24
    pitch.at[i]=min(.3,pitch.at[i]!+pitch.v[i]!*dt)
   }else{
    settle(pitch,i,max(-.09,min(.09,-(heavy?.006:.009)*s.accel))-atan2(rise,max(4,abs(s.speed))),dt,w)
    if(flew[i])heave.v[i]=max(-1.6,fell[i]!*.3)
   }
   flew[i]=s.air?1:0;fell[i]=rise
   settle(heave,i,0,dt,w*1.3)
   // A motorcycle balances its bend: the lean is exactly atan(v²κ/g).
   settle(roll,i,bike?-max(-.7,min(.7,atan(side/gravity))):max(-.09,min(.09,side*(heavy?.008:.011))),dt,w)
   e.set(pitch.at[i]!,s.yaw,roll.at[i]!);q.setFromEuler(e)
   body.compose(v.set(s.x,.06+(s.y??0)+max(-.12,heave.at[i]!),s.z),q,one);model.mesh.setMatrixAt(n,body)
   const lit=s.siren??(kind==='police'&&s.speed>9)
   ;(model.mesh.geometry.getAttribute('brake') as T.InstancedBufferAttribute).setXYZ(n,s.accel<-.4||s.speed<.05?1:0,lit?1+Math.floor(t*5+i)%2:0,s.see?1:0)
   // Wheels: rolled by distance travelled; the front pair steered by the bend.
   const steer=model.axles.length?Math.max(-.5,Math.min(.5,atan(s.curve*(model.axles[1]!-model.axles[0]!)))):0,spin=s.s/model.wheel
   model.axles.forEach((z,a)=>{for(const side of bike?[0]:[-1,1]){
    v.setFromMatrixPosition(part.makeTranslation(side*model.track,model.wheel,z).premultiply(body))
    e.set(spin,s.yaw+(a===1?steer:0),bike?roll.at[i]!:0);q.setFromEuler(e)
    wheels.setMatrixAt(slot.wheel++,part.compose(v,q,at.set(bike?.14:kind==='bus'?.3:.26,model.wheel,model.wheel)))
   }})
   e.set(0,s.yaw,0);q.setFromEuler(e)
   shade.setMatrixAt(slot.shade++,part.compose(v.set(s.x,mine?.14:.065,s.z),q,at.set(width+.5,1,length+.6)))
   const ahead=length/2+4.6
   if(!mine||s.see||s.speed>.05)beams.setMatrixAt(slot.beam++,part.compose(v.set(s.x+Math.sin(s.yaw)*ahead,mine?.16:.05,s.z+Math.cos(s.yaw)*ahead),q,at.set(width+1.6,1,9.5)))
  })
  for(const [k,m] of models){
   m.mesh.count=used.get(k)!;m.mesh.instanceMatrix.needsUpdate=true;m.mesh.instanceColor!.needsUpdate=true
   ;(m.mesh.geometry.getAttribute('brake') as T.InstancedBufferAttribute).needsUpdate=true
  }
  wheels.count=slot.wheel;shade.count=slot.shade;beams.count=slot.beam;beams.instanceMatrix.needsUpdate=true
  wheels.instanceMatrix.needsUpdate=true;shade.instanceMatrix.needsUpdate=true
 }
 tick(0)
 return {root,tick}
}
