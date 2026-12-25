import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {lightsUp,poolMaterial} from './nightfall.ts'
import {cityFleet,vehicleAt,type VehicleKind,type VehicleState} from '../world/city-traffic.ts'

// 미래도시 street traffic, modelled at real size (metres) after current
// Korean-built shapes, without badges: a pixel-lamp electric crossover, a
// fastback sedan, the same sedan as an orange city taxi with its roof lamp,
// a one-box people mover with a full-width light bar, and a low-floor
// electric city bus in trunk-line blue.
// Each body is one side profile extruded across the width with rounded
// edges, a narrower glasshouse above the beltline, then lamps, mirrors,
// cladding and seams. One instanced mesh per model plus one for all wheels
// keeps the whole fleet to seven draw calls.
// Local frame: +z forward, +x the driver's left, ground at y=0.
const {PI,sin,cos,atan}=Math

type Part={g:T.BufferGeometry,color:number,paint:number,glow:number}
class Build{
 parts:Part[]=[]
 add(g:T.BufferGeometry,color:number,paint=0,glow=0,m?:T.Matrix4){
  const p=(g.index?g.toNonIndexed():g.clone());if(m)p.applyMatrix4(m)
  p.deleteAttribute('uv');if(!p.getAttribute('normal'))p.computeVertexNormals()
  this.parts.push({g:p,color,paint,glow});return this
 }
 box(color:number,x:number,y:number,z:number,w:number,h:number,d:number,paint=0,glow=0,rx=0,ry=0,rz=0){
  const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(w,h,d))
  return this.add(new T.BoxGeometry(1,1,1),color,paint,glow,m)
 }
 // A bar between two side-view points (z,y) at lateral offset x.
 strut(color:number,x:number,a:[number,number],b:[number,number],t:number,w=t,paint=0){
  const len=Math.hypot(b[0]-a[0],b[1]-a[1])
  return this.box(color,x,(a[1]+b[1])/2,(a[0]+b[0])/2,w,t,len,paint,0,-Math.atan2(b[1]-a[1],b[0]-a[0]))
 }
 geometry(){
  const tint=new T.Color()
  for(const p of this.parts){
   const n=p.g.getAttribute('position').count,c=new Float32Array(n*3),paint=new Float32Array(n),glow=new Float32Array(n)
   tint.setHex(p.color)
   for(let i=0;i<n;i++){c[i*3]=tint.r;c[i*3+1]=tint.g;c[i*3+2]=tint.b;paint[i]=p.paint;glow[i]=p.glow}
   p.g.setAttribute('color',new T.BufferAttribute(c,3));p.g.setAttribute('paint',new T.BufferAttribute(paint,1));p.g.setAttribute('glow',new T.BufferAttribute(glow,1))
  }
  const g=mergeGeometries(this.parts.map(p=>p.g),false)!;this.parts=[];return g
 }
}

// Side profile in (forward, up), extruded across the width with rounded edges.
type Pt=[number,number]
type Arch={at:number,r:number,cy:number}
function profile(points:Pt[],arches:Arch[]=[],bottom=.3){
 const s=new T.Shape()
 // Points run counter-clockwise from the rear bottom: along the bottom
 // (wheel arches cut in), up the nose, back over the top, down the tail.
 const [p0,...rest]=points
 s.moveTo(p0![0],p0![1])
 for(const a of [...arches].sort((m,n)=>m.at-n.at)){
  const off=Math.asin(Math.max(-1,Math.min(1,(bottom-a.cy)/a.r)))
  s.lineTo(a.at-a.r*cos(off),bottom)
  s.absarc(a.at,a.cy,a.r,PI-off,off,true)
 }
 for(const [u,v] of rest)s.lineTo(u,v)
 return s
}
function extrude(shape:T.Shape,width:number,round=.06){
 const g=new T.ExtrudeGeometry(shape,{depth:width-round*2,bevelEnabled:true,bevelThickness:round,bevelSize:round*.7,bevelSegments:2,curveSegments:6})
 g.rotateY(-PI/2);g.translate((width-round*2)/2,0,0)
 return g
}
const ink=0x1d2227,glass=0x415d6e,chrome=0xc9d0d4,trimBlack=0x2a2e33,lampWarm=0xfff4dc,lampRed=0xe0342e,amber=0xffb12e

function wheelArchLiners(b:Build,axles:number[],r:number,cy:number,width:number){
 const g=new T.CylinderGeometry(r,r,width-.3,14,1,false,0,PI);g.rotateZ(PI/2)
 for(const z of axles)b.add(g,0x15181b,0,0,new T.Matrix4().makeTranslation(0,cy,z))
}
// Pixel lamp: a dark housing with a grid of small square lights.
function pixels(b:Build,x:number,y:number,z:number,cols:number,rows:number,size:number,glow:number,color:number,face=1){
 b.box(ink,x,y,z,cols*size+.04,rows*size+.04,.03)
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)b.box(color,x+(i-(cols-1)/2)*size,y+(j-(rows-1)/2)*size,z+.018*face,size*.72,size*.72,.012,0,glow)
}

function crossover(){
 const b=new Build(),W=1.89,a=1.5,r=.44,cy=.37
 b.add(extrude(profile([[-2.28,.3],[2.28,.3],[2.35,.46],[2.36,.7],[2.29,.83],[2.02,.94],[1.4,1.07],[-2.2,1.09],[-2.3,1.0],[-2.33,.62]],[{at:-a,r,cy},{at:a,r,cy}]),W),0xffffff,1)
 const gw=W-.2
 b.add(extrude(profile([[-2.17,1.06],[1.4,1.06],[.4,1.58],[-1.95,1.6],[-2.14,1.5]]),gw,.05),glass)
 b.box(0xffffff,0,1.615,-.78,gw-.08,.035,2.32,1)
 for(const s of [-1,1]){
  const x=s*(gw/2+.004)
  b.strut(0xffffff,x,[1.4,1.08],[.42,1.58],.07,.04,1)
  // Wide C-pillar sweeping into the roof, a black B-pillar.
  b.box(0xffffff,x,1.33,-1.84,.04,.5,.62,1,0,0,0,0)
  b.strut(0xffffff,x,[-1.5,1.08],[-1.62,1.58],.12,.04,1)
  b.box(trimBlack,x,1.33,-.32,.035,.5,.09)
  // Clamshell seam, door cuts, the diagonal crease and flush handles.
  b.box(0x9a9a9a,s*(W/2+.003),.72,.38,.01,.62,.012,1)
  b.box(0x9a9a9a,s*(W/2+.003),.72,-.98,.01,.62,.012,1)
  b.strut(0xb8b8b8,s*(W/2+.004),[-1.0,.48],[.9,.78],.02,.01,1)
  for(const z of [.05,-1.2])b.box(chrome,s*(W/2+.01),.95,z,.015,.03,.2)
  // Mirror on a short arm, black cladding over the arches and sills.
  b.box(trimBlack,s*(W/2+.09),1.13,1.2,.16,.09,.16);b.box(0xffffff,s*(W/2+.17),1.13,1.2,.06,.13,.2,1)
  b.box(trimBlack,s*(W/2-.02),.33,0,.04,.1,2.1)
  for(const z of [-a,a])b.box(trimBlack,s*(W/2-.02),.62,z,.05,.16,1.02)
  // Pixel headlamps and the lower lamp line; tail pixels each side.
  pixels(b,s*.58,.7,2.345,4,3,.068,1,lampWarm)
  pixels(b,s*.58,1.0,-2.31,4,3,.055,2,lampRed,-1)
  b.box(amber,s*.78,.45,2.33,.18,.03,.04,0,1)
 }
 b.box(ink,0,1.0,-2.315,.62,.07,.02)
 b.box(trimBlack,0,.42,2.34,1.3,.16,.05)
 b.box(trimBlack,0,.4,-2.32,1.5,.12,.05)
 b.box(0x3c4249,0,.6,2.36,.8,.06,.02)
 wheelArchLiners(b,[-a,a],r-.02,cy,W)
 return {geometry:b.geometry(),axles:[-a,a],track:W/2-.17,wheel:.37,height:1.6}
}

function sedan(taxi:boolean){
 const b=new Build(),W=1.86,rear=-1.36,front=1.48,r=.42,cy=.34
 b.add(extrude(profile([[-2.4,.32],[2.38,.3],[2.46,.46],[2.45,.64],[2.3,.75],[1.55,.86],[1.0,.92],[-1.76,.97],[-2.05,1.0],[-2.42,.97],[-2.47,.78],[-2.45,.5]],[{at:rear,r,cy},{at:front,r,cy}],.3),W),0xffffff,1)
 const gw=W-.24
 b.add(extrude(profile([[-2.02,.96],[1.02,.92],[.15,1.4],[-.7,1.445],[-1.3,1.4]]),gw,.05),glass)
 b.box(0xffffff,0,1.44,-.55,gw-.16,.03,1.25,1)
 for(const s of [-1,1]){
  const x=s*(gw/2+.004)
  b.strut(0xffffff,x,[1.02,.93],[.15,1.4],.07,.04,1)
  b.strut(0xffffff,x,[-1.3,1.4],[-2.02,.97],.09,.04,1)
  b.box(trimBlack,x,1.18,-.42,.035,.42,.09)
  // Chrome window line running back into the C-pillar.
  b.strut(chrome,s*(gw/2+.01),[.95,.95],[-1.8,.99],.025,.012)
  b.box(0x9a9a9a,s*(W/2+.003),.68,.2,.01,.58,.012,1)
  b.box(0x9a9a9a,s*(W/2+.003),.68,-1.08,.01,.58,.012,1)
  b.strut(0xb8b8b8,s*(W/2+.004),[-2.2,.8],[1.9,.74],.02,.01,1)
  for(const z of [-.1,-1.35])b.box(chrome,s*(W/2+.01),.86,z,.015,.03,.2)
  b.box(trimBlack,s*(W/2+.08),1.0,.95,.14,.08,.14);b.box(0xffffff,s*(W/2+.15),1.0,.95,.06,.12,.2,1)
  b.box(trimBlack,s*(W/2-.02),.34,0,.04,.08,2.2)
  // Slim headlamp under a light strip that runs up the hood edge.
  b.box(ink,s*.62,.68,2.43,.42,.1,.05);b.box(lampWarm,s*.62,.68,2.457,.36,.06,.01,0,1)
  b.strut(lampWarm,s*.78,[2.3,.76],[1.75,.85],.018,.02)
 }
 // Full-width tail lamp bar and a mesh grille.
 b.box(ink,0,.86,-2.47,1.62,.09,.03);b.box(lampRed,0,.86,-2.488,1.56,.045,.01,0,2)
 b.box(trimBlack,0,.48,2.45,1.1,.2,.04)
 for(let i=0;i<6;i++)b.box(0x4a5058,-.45+i*.18,.48,2.475,.012,.17,.01)
 if(taxi){
  // Roof lamp: a white cap with the TAXI band lit in amber.
  b.box(0xf4f1e8,0,1.55,-.55,.62,.16,.24)
  b.box(0xffc33a,0,1.55,-.55,.5,.07,.25,0,1)
  b.box(0x2f3438,0,1.465,-.55,.4,.03,.18)
 }
 wheelArchLiners(b,[rear,front],r-.02,cy,W)
 return {geometry:b.geometry(),axles:[rear,front],track:W/2-.17,wheel:.34,height:1.45}
}

function peopleMover(){
 const b=new Build(),W=1.99,rear=-1.6,front=1.67,r=.45,cy=.36
 b.add(extrude(profile([[-2.58,.32],[2.55,.32],[2.63,.5],[2.63,.8],[2.56,.97],[-2.58,.99],[-2.63,.62]],[{at:rear,r,cy},{at:front,r,cy}],.32),W,.08),0xffffff,1)
 const gw=W-.16
 b.add(extrude(profile([[-2.56,.97],[2.54,.95],[2.25,1.35],[1.4,1.92],[-2.4,1.98],[-2.58,1.86]]),gw,.07),glass)
 b.box(0xffffff,0,1.99,-.55,gw-.12,.04,3.8,1)
 for(const s of [-1,1]){
  const x=s*(gw/2+.004)
  b.strut(0xffffff,x,[2.54,.96],[1.42,1.92],.09,.04,1)
  b.box(0xffffff,x,1.45,-2.42,.04,.95,.18,1)
  for(const z of [.7,-.95])b.box(trimBlack,x,1.45,z,.035,.9,.08)
  // Sliding door rail and seams.
  b.box(0x8a8a8a,s*(W/2+.004),1.0,-1.2,.01,.03,1.9,1)
  b.box(0x9a9a9a,s*(W/2+.003),.68,.7,.01,.6,.012,1)
  b.box(trimBlack,s*(W/2+.09),1.1,1.95,.15,.09,.15);b.box(0xffffff,s*(W/2+.16),1.1,1.95,.06,.13,.2,1)
  b.box(trimBlack,s*(W/2-.02),.36,0,.04,.12,2.4)
  // Tall rear lamps; lower pixel headlamps in the bumper.
  b.box(ink,s*.86,1.45,-2.6,.1,.8,.05);b.box(lampRed,s*.86,1.45,-2.625,.06,.74,.01,0,2)
  pixels(b,s*.66,.62,2.64,3,2,.06,1,lampWarm)
 }
 // The full-width light bar across the nose.
 b.box(ink,0,.95,2.585,1.84,.06,.05);b.box(lampWarm,0,.95,2.615,1.8,.025,.01,0,1)
 b.box(trimBlack,0,.42,2.64,1.5,.18,.04)
 for(let i=0;i<9;i++)b.box(0x3e444b,-.64+i*.16,.62,2.645,.08,.16,.01)
 b.box(trimBlack,0,.42,-2.62,1.6,.16,.04)
 wheelArchLiners(b,[rear,front],r-.02,cy,W)
 return {geometry:b.geometry(),axles:[rear,front],track:W/2-.18,wheel:.36,height:1.99}
}

function cityBus(){
 const b=new Build(),W=2.49,rear=-2.9,front=2.95,r=.6,cy=.5
 b.add(extrude(profile([[-5.44,.34],[5.44,.34],[5.48,.6],[5.48,1.12],[-5.47,1.14],[-5.48,.6]],[{at:rear,r,cy},{at:front,r,cy}],.34),W,.1),0xffffff,1)
 b.add(extrude(profile([[-5.43,1.12],[5.47,1.12],[5.45,2.68],[5.36,2.76],[-5.42,2.76]]),W-.06,.08),glass)
 // White roof with battery and cooling pods, a white skirt line.
 b.box(0xf1f3f2,0,2.92,0,W-.04,.32,10.8)
 b.box(0xe1e5e6,0,3.18,-1.2,1.9,.24,4.2);b.box(0xd5dadc,0,3.16,3.4,1.6,.2,1.6)
 b.box(0xf1f3f2,0,.42,0,W+.01,.14,10.6)
 // Side window posts; doors on the kerb side (the bus's right, -x).
 for(const s of [-1,1])for(let z=-5;z<=4.4;z+=1.36)b.box(0xffffff,s*(W/2-.02),1.94,z,.04,1.62,.1,1)
 for(const z of [4.55,.15]){
  b.box(0x1e2830,-(W/2+.005),1.45,z,.02,2.3,1.18)
  b.box(0x9aa7ad,-(W/2+.01),1.45,z,.015,2.3,.04)
  b.box(0xffc33a,-(W/2+.012),2.72,z,.01,.06,1.1,0,1)
 }
 // Front: big screen, destination display, lamps; rear: lamp columns.
 b.box(0x1c1f22,0,2.6,5.47,1.9,.26,.03);b.box(0xffb23a,0,2.6,5.49,1.6,.14,.01,0,1)
 for(const s of [-1,1]){
  b.box(ink,s*.95,.78,5.49,.36,.16,.04);b.box(lampWarm,s*.95,.78,5.51,.3,.09,.01,0,1)
  b.box(ink,s*1.08,1.3,-5.49,.14,.9,.04);b.box(lampRed,s*1.08,1.3,-5.51,.09,.84,.01,0,2)
  b.box(trimBlack,s*(W/2+.18),2.25,5.25,.06,.5,.16)
 }
 // Rear wall over the battery bay, a small window above it.
 b.box(0xffffff,0,1.62,-5.47,W-.02,1.02,.05,1)
 b.box(0x1c1f22,0,2.45,-5.5,1.6,.22,.03);b.box(0xffb23a,0,2.45,-5.52,.6,.12,.01,0,1)
 for(let i=0;i<7;i++)b.box(0x1e4a99,-.75+i*.25,1.5,-5.5,.12,.5,.01)
 b.box(trimBlack,0,.5,5.5,2.3,.24,.06);b.box(trimBlack,0,.5,-5.5,2.3,.24,.06)
 wheelArchLiners(b,[rear,front],r-.03,cy,W)
 return {geometry:b.geometry(),axles:[rear,front],track:W/2-.3,wheel:.5,height:3.3}
}

// One wheel: tyre with a rounded shoulder, a dark aero rim with spokes, a hub cap.
function wheelGeometry(){
 const b=new Build()
 const tyre=new T.LatheGeometry([[.64,-.5],[.92,-.5],[1,-.3],[1,.3],[.92,.5],[.64,.5]].map(([x,y])=>new T.Vector2(x!,y!)),12)
 tyre.rotateZ(PI/2);b.add(tyre,0x1e2124)
 const rim=new T.CylinderGeometry(.66,.66,.86,12);rim.rotateZ(PI/2);b.add(rim,0x5e666d)
 // Five spokes on each face, so a wheel reads the same from either side.
 for(const x of [-.44,.44])for(let i=0;i<5;i++){const a=i/5*PI*2;b.box(0xb7bec3,x,sin(a)*.34,cos(a)*.34,.05,.14,.62,0,0,a)}
 b.box(0xd4dadd,0,0,0,.92,.16,.16)
 return b.geometry()
}

// Paint comes from the instance colour where the vertex is marked as paint;
// lamps glow (daytime running lights, tail lights, brighter when braking).
// After dark the head and tail lamps burn brighter (uNight, set by nightGlow).
const fleetNight={value:0}
function fleetMaterial(){
 const m=lightsUp(new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.18}),{uniform:fleetNight})
 m.onBeforeCompile=s=>{
  s.uniforms.uNight=fleetNight
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float paint;attribute float glow;attribute float brake;varying float vGlow;uniform float uNight;')
   .replace('#include <color_vertex>','vColor=color;\n#ifdef USE_INSTANCING_COLOR\nvColor*=mix(vec3(1.),instanceColor,paint);\n#endif\nvGlow=glow<.5?0.:glow<1.5?.9*(1.+1.6*uNight):(.35+brake*1.6)*(1.+1.1*uNight);')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vGlow;')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*vGlow;')
 }
 m.customProgramCacheKey=()=>'city-fleet'
 return m
}

const paints:Record<VehicleKind,number[]>={
 hatch:[0xc4b79c,0xe9ebe8,0x3f7d84,0x2a2e33,0x8b9399],
 sedan:[0x6c7177,0xeeeeeb,0x223a5c],
 taxi:[0xe8873a,0xf1f0ea,0xe8873a],
 van:[0x5d5247,0xe9e5dc,0xb8bdc1],
 bus:[0x2c64c6]
}
const builders:Record<VehicleKind,()=>ReturnType<typeof crossover>>={hatch:crossover,sedan:()=>sedan(false),taxi:()=>sedan(true),van:peopleMover,bus:cityBus}
export const vehicleModel=(kind:VehicleKind)=>builders[kind]()
export {wheelGeometry,fleetMaterial}

export type CityFleet=ReturnType<typeof cityFleetView>
export function cityFleetView(scene:T.Object3D){
 const root=new T.Group();root.name='city-fleet';scene.add(root)
 const material=fleetMaterial(),kinds=[...new Set(cityFleet.map(v=>v.kind))]
 const models=new Map(kinds.map(k=>{
  const spec=builders[k](),ids=cityFleet.flatMap((v,i)=>v.kind===k?[i]:[])
  spec.geometry.setAttribute('brake',new T.InstancedBufferAttribute(new Float32Array(ids.length),1))
  const mesh=new T.InstancedMesh(spec.geometry,material,ids.length)
  mesh.name='city-fleet-'+k;mesh.castShadow=true;mesh.frustumCulled=false
  const colors=ids.map((_,n)=>new T.Color(paints[k][n%paints[k].length]!))
  colors.forEach((c,n)=>mesh.setColorAt(n,c))
  root.add(mesh)
  return [k,{...spec,ids,mesh,colors}]
 }))
 const wheels=new T.InstancedMesh(wheelGeometry(),material,cityFleet.length*4)
 wheels.geometry.setAttribute('brake',new T.InstancedBufferAttribute(new Float32Array(cityFleet.length*4),1))
 wheels.name='city-fleet-wheels';wheels.castShadow=true;wheels.frustumCulled=false;root.add(wheels)
 // Soft contact shade under each vehicle (shadow maps are off on low-spec phones).
 const shadeGeo=new T.PlaneGeometry(1,1,6,6);shadeGeo.rotateX(-PI/2)
 const alpha=new Float32Array(shadeGeo.getAttribute('position').count*4),pos=shadeGeo.getAttribute('position')
 for(let i=0;i<pos.count;i++){const d=Math.max(Math.abs(pos.getX(i))*2,Math.abs(pos.getZ(i))*2);alpha.set([1,1,1,Math.max(0,1-d**3)*.5],i*4)}
 shadeGeo.setAttribute('color',new T.BufferAttribute(alpha,4))
 const shade=new T.InstancedMesh(shadeGeo,new T.MeshBasicMaterial({color:0x2c2620,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),cityFleet.length)
 shade.name='city-fleet-shade';shade.renderOrder=1;shade.frustumCulled=false;root.add(shade)
 // Headlight throw on the road ahead, only after dark.
 const beamGeo=new T.PlaneGeometry(1,1);beamGeo.rotateX(-PI/2)
 const beams=new T.InstancedMesh(beamGeo,poolMaterial(0xfff0cc,.34),cityFleet.length)
 beams.name='city-fleet-beams';beams.visible=false;beams.renderOrder=2;beams.frustumCulled=false;root.add(beams)
 const body=new T.Matrix4(),part=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ'),v=new T.Vector3(),one=new T.Vector3(1,1,1),at=new T.Vector3()
 // Suspension: the body pitches against acceleration and leans out of bends.
 const pitch=new Float32Array(cityFleet.length),roll=new Float32Array(cityFleet.length)
 let last=0
 function tick(t:number,live?:readonly VehicleState[]){
  const dt=Math.min(.1,Math.max(0,t-last));last=t
  const ease=1-Math.exp(-dt*6)
  // Only vehicles out of the tunnels are drawn: they are packed to the
  // front of each instanced mesh and the draw count trimmed to match.
  const used=new Map([...models.keys()].map(k=>[k,0])),slot={wheel:0,shade:0,beam:0}
  cityFleet.forEach((spec,i)=>{
   const s=live?.[i]??vehicleAt(t,i),model=models.get(spec.kind)!
   if(!s.visible)return
   const n=used.get(spec.kind)!;used.set(spec.kind,n+1)
   model.mesh.setColorAt(n,model.colors[model.ids.indexOf(i)]!)
   const bus=spec.kind==='bus'
   pitch[i]=pitch[i]!+((bus?.004:.007)*s.accel-pitch[i]!)*ease
   roll[i]=roll[i]!+(-(bus?.012:.02)*s.speed*s.speed*s.curve-roll[i]!)*ease
   e.set(pitch[i]!,s.yaw,roll[i]!);q.setFromEuler(e)
   body.compose(v.set(s.x,.06,s.z),q,one);model.mesh.setMatrixAt(n,body)
   ;(model.mesh.geometry.getAttribute('brake') as T.InstancedBufferAttribute).setX(n,s.accel<-.4||s.speed<.05?1:0)
   // Wheels: rolled by distance travelled; the front pair steered by the bend.
   const steer=atan(s.curve*(model.axles[1]!-model.axles[0]!)),spin=s.s/model.wheel
   model.axles.forEach((z,a)=>{for(const side of [-1,1]){
    e.set(0,s.yaw,0);q.setFromEuler(e)
    v.set(side*model.track,model.wheel+.06,z).applyQuaternion(q).add(at.set(s.x,0,s.z))
    e.set(spin,s.yaw+(a===1?steer:0),0,'YXZ');q.setFromEuler(e)
    part.compose(v,q,new T.Vector3(bus?.3:.24,model.wheel,model.wheel))
    wheels.setMatrixAt(slot.wheel++,part)
   }})
   e.set(0,s.yaw,0);q.setFromEuler(e)
   shade.setMatrixAt(slot.shade++,part.compose(v.set(s.x,.065,s.z),q,new T.Vector3(spec.width+.5,1,spec.length+.6)))
   const ahead=spec.length/2+4.6
   beams.setMatrixAt(slot.beam++,part.compose(v.set(s.x+Math.sin(s.yaw)*ahead,.05,s.z+Math.cos(s.yaw)*ahead),q,new T.Vector3(spec.width+1.6,1,9.5)))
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
