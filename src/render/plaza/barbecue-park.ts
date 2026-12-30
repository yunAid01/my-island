import * as T from 'three'
import {rise,span} from '../../world/harbor/harbor.ts'
import {grillStatus,type Grill,type GrillPhase} from '../../world/plaza/barbecue.ts'
import {group} from '../pets/toys.ts'
import {pi,bake,pitX,pitZ} from './barbecue/wood.ts'
import {lanterns,picnic} from './barbecue/picnic.ts'
import {hearth,cookingTongs} from './barbecue/hearth.ts'
import {servings} from './barbecue/servings.ts'

export function barbecuePark(home:T.Object3D,x:number,z:number){
 const root=group(home,x/span,0,z/span)
 root.scale.set(1/span,1/rise,1/span)
 root.name='barbecue-park'
 const frame=new T.Group(),light=new T.Group(),coals=new T.Group()
 lanterns(frame,light)
 picnic(frame)
 hearth(frame,coals)
 const food={fish:servings('fish'),meat:servings('meat'),shrimp:servings('shrimp'),mushroom:servings('mushroom')}
 const trays=Object.values(food)
 const heat=bake(coals,'coals',true),bulbs=bake(light,'lamps',true)
 const tongs=cookingTongs()
 const toolRest=new T.Vector3(pitX-.29,1.062,pitZ+.879)
 root.add(bake(frame,'deck'),bulbs,heat,...trays,tongs)
 const trail=new T.CatmullRomCurve3([
  new T.Vector3(0,0,0),new T.Vector3(-.083,.21,.051),new T.Vector3(.06,.47,0),
  new T.Vector3(.19,.675,-.037),new T.Vector3(.116,.89,0)
 ])
 const smoke=new T.InstancedMesh(new T.TubeGeometry(trail,16,.047,6),new T.MeshBasicMaterial({
  color:0xfff1df,transparent:true,opacity:.26,depthWrite:false
 }),3)
 const sparks=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffc040,toneMapped:false}),9)
 smoke.name='barbecue-smoke'
 sparks.name='barbecue-sparks'
 for(const m of [smoke,sparks]){
  m.position.set(pitX,1.207,pitZ)
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.boundingSphere=new T.Sphere(new T.Vector3(0,.49,0),1.072)
  root.add(m)
 }
 const still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 const pose=new T.Object3D()
 let flipAt:number|undefined
 const white=new T.Color(0xffffff),golden=new T.Color(0xffae66),toasted=new T.Color(0xb05e42)
 // Clip the cooking view above the actual control strip instead of moving
 // any scenery, so it remains the same island in both portrait and landscape.
 const lens=new T.PerspectiveCamera(41,1,.06,180)
 const focus=new T.Vector3(x+pitX,1.263,z+pitZ+.082)
 const angle=new T.Vector3(-.196,.811,.571).normalize()
 function closeup(width:number,height:number,bottom:number){
  const clear=Math.max(.35,1-bottom/height)
  const h=Math.max(2.35*height/width,2.42/clear)
  lens.position.copy(focus).addScaledVector(angle,h/(2*Math.tan(lens.fov*pi/360)))
  lens.lookAt(focus)
  lens.setViewOffset(width,height,0,height*(1-clear)/2,width,height)
  return lens
 }
 function tick(seconds:number,phase:GrillPhase,grill:Grill|null=null,now=performance.now()/1000){
  const t=still?0:seconds
  bulbs.material.color.setScalar(1+.105*Math.sin(2*t))
  const skewers=food[grill?.skewer.id??'meat']
  heat.visible=smoke.visible=phase!=='idle'
  for(const tray of trays)tray.visible=heat.visible&&tray===skewers
  sparks.visible=phase==='grilling'||phase==='ready'
  if(!grill?.flipped||phase==='idle')flipAt=undefined
  else flipAt??=t
  const turn=flipAt===undefined?0:still?1:Math.min(1,Math.max(0,(t-flipAt)/.36))
  // Only the visible flip cue moves the tool; no timer, save, or consumption rule.
  const reach=phase==='grilling'&&turn>0&&turn<1?Math.sin(pi*turn)**.72:0
  tongs.position.set(toolRest.x+(pitX-toolRest.x)*reach,
   toolRest.y+(1.31+.113*Math.sin(pi*turn)-toolRest.y)*reach,
   toolRest.z+(pitZ+.18-toolRest.z)*reach)
  tongs.rotation.set(-.15*reach,pi/2*(1-reach),-.09*reach)
  if(phase==='idle')return
  for(let i=0;i<skewers.count;i++){
   const offset=skewers.count===1?0:i-1
   pose.position.set(offset*.401,.113*Math.sin(pi*turn),0)
   pose.scale.setScalar(1)
   pose.rotation.set(0,.068*offset,turn*pi)
   pose.updateMatrix()
   skewers.setMatrixAt(i,pose.matrix)
  }
  skewers.instanceMatrix.needsUpdate=true
  const charred=phase==='burnt'
  const progress=grillStatus(grill,now).progress
  const sear=phase==='ready'?1:grill?Math.min(1,progress/.65):0
  const roast=(phase==='ready'||grill?.flipped) ? .52+.48*sear:.52*sear
  const paint=skewers.material
  if(charred)paint.color.setHex(0x433538)
  else{
   paint.color.lerpColors(white,golden,roast)
   if(grill&&progress>.78)paint.color.lerp(toasted,(progress-.78)*3.7)
  }
  if(paint instanceof T.MeshStandardMaterial){
   paint.emissive.setHex(0xff5e19)
   paint.emissiveIntensity=charred?0:.07+.022*Math.sin(t*7)
   paint.roughness=.76-.39*roast
  }
  smoke.material.color.setHex(charred?0x66555c:0xfff1df)
  heat.material.color.setScalar(charred?.32:.932+.129*Math.sin(t*8)+.056*Math.cos(t*17))
  for(let i=0;i<3;i++){
   const a=t*2+i*4
   pose.position.set((i-1)*.396+.052*Math.sin(a),.065+.071*Math.sin(a),.057*Math.cos(a))
   pose.rotation.set(0,.54*Math.sin(a),.14*Math.cos(a))
   const width=charred?1.99:.76
   pose.scale.set(width,.815+.121*Math.cos(a),width)
   pose.updateMatrix()
   smoke.setMatrixAt(i,pose.matrix)
  }
  smoke.instanceMatrix.needsUpdate=true
  if(!sparks.visible)return
  for(let i=0;i<sparks.count;i++){
   const f=(t*.91+i*.618)%1,r=.026*Math.sin(pi*f)
   pose.position.set(.609*Math.sin(i*3.67)+.128*f,f*.79,.34*Math.cos(i*2.39))
   pose.scale.set(r,1.87*r,r)
   pose.updateMatrix()
   sparks.setMatrixAt(i,pose.matrix)
  }
  sparks.instanceMatrix.needsUpdate=true
 }
 tick(0,'idle')
 function draw(width:number,height:number,bottom:number,cast:T.Object3D[],render:(lens:T.Camera)=>void){
  const visible=cast.filter(o=>o.visible)
  for(const o of visible)o.visible=false
  try{render(closeup(width,height,bottom))}
  finally{for(const o of visible)o.visible=true}
 }
 return {tick,frame:closeup,draw}
}
