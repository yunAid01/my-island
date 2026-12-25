import * as T from 'three'
import type {HousePlan} from '../world/house-plan.ts'

// Everything here is authored light: unlit gradients plus one lamp pool. It costs
// no shadow map, so phones and the low-power renderer get the same warm room.
const fade=(u:number)=>u*u*(3-2*u)
function image(size:number,pixel:(x:number,y:number)=>readonly [number,number,number,number]){
 const data=new Uint8Array(size*size*4)
 for(let i=0;i<size*size;i++)data.set(pixel((i%size+.5)/size*2-1,(Math.floor(i/size)+.5)/size*2-1).map(Math.round),4*i)
 const map=new T.DataTexture(data,size,size)
 map.magFilter=map.minFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}
// Contact under furniture, squarer than a blob so it follows a cabinet's plinth.
const contactPlane=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
const contact=new T.MeshBasicMaterial({color:0x431c21,transparent:true,depthWrite:false,
 map:image(64,(x,z)=>[255,255,255,119*(1-T.MathUtils.smoothstep(Math.pow(x**4+z**4,.25),.42,1))])})
export function contactShade(w:number,d:number){
 const mat=new T.Mesh(contactPlane,contact)
 mat.name='contact-shade'
 mat.scale.set(w,1,d)
 return mat
}
// Lamplight pooling behind the cutaway and falling away towards the corners.
export function roomBackdrop(){
 const map=image(128,(x,y)=>{
  const u=fade(T.MathUtils.clamp(Math.hypot(x*.82,(y-.35)*.9)/1.25,0,1))
  // A little ordered grain keeps the wide, dark ramp from banding.
  const grain=((Math.round(x*64)*7+Math.round(y*64)*5)%4-1.5)*.45
  return [T.MathUtils.lerp(138,52,u)+grain,T.MathUtils.lerp(97,34,u)+grain,T.MathUtils.lerp(76,40,u)+grain,255]
 })
 map.colorSpace=T.SRGBColorSpace
 return map
}
type Vertex=[number,number,number,number]
class Gradient{
 at:number[]=[];tone:number[]=[]
 quad(a:Vertex,b:Vertex,c:Vertex,d:Vertex){
  for(const [x,y,z,alpha] of [a,b,c,a,c,d]){this.at.push(x,y,z);this.tone.push(1,1,1,alpha)}
 }
 mesh(name:string,color:number,extra:T.MeshBasicMaterialParameters={}){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(this.at,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(this.tone,4))
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color,vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,...extra}))
  mesh.name=name
  return mesh
 }
}
// The skirting and wainscot stand proud of the wall; shade sits just clear of them.
const clear=.192
function corners({width,depth}:HousePlan){
 const g=new Gradient(),x=width/2-clear,z=-depth/2+clear,front=depth/2
 const bands=[[0,.4],[.28,.2],[.62,.065],[1.15,0]] as const
 for(let i=0;i<bands.length-1;i++){
  const [a,p]=bands[i]!,[b,q]=bands[i+1]!
  // Floor, mitred where the walls meet.
  g.quad([-x+a,.012,z+a,p],[x-a,.012,z+a,p],[x-b,.012,z+b,q],[-x+b,.012,z+b,q])
  // The back wall, then both sides from the floor and from the corner.
  g.quad([-x,a*.8,z,p*.7],[x,a*.8,z,p*.7],[x,b*.8,z,q*.7],[-x,b*.8,z,q*.7])
  for(const s of [-1,1]){
   g.quad([s*(x-a),.012,z+a,p],[s*(x-a),.012,front,p],[s*(x-b),.012,front,q],[s*(x-b),.012,z+b,q])
   g.quad([s*x,a*.8,z,p*.7],[s*x,a*.8,front,p*.7],[s*x,b*.8,front,q*.7],[s*x,b*.8,z,q*.7])
   g.quad([s*(x-a),0,z,p*.6],[s*(x-a),3.9,z,p*.6],[s*(x-b),3.9,z,q*.6],[s*(x-b),0,z,q*.6])
   g.quad([s*x,0,z+a,p*.6],[s*x,3.9,z+a,p*.6],[s*x,3.9,z+b,q*.6],[s*x,0,z+b,q*.6])
  }
 }
 return g.mesh('corner-shade',0x4a2420)
}
export const windowAt=({width,depth}:HousePlan,side:number)=>({x:side*(width/2-2.4),y:2.25,z:-depth/2})
// One low sun projects all eight panes: the same slope and drift for both windows.
const slope=.52,drift=.16
export function paneOnFloor(plan:HousePlan,side:number,x:number,y:number){
 const w=windowAt(plan,side),reach=(w.y+y)/slope
 return {x:w.x+x+drift*reach,z:w.z+.36+reach}
}
function sunlight(plan:HousePlan){
 const g=new Gradient(),soft=.12
 for(const side of [-1,1])for(const px of [-.51,.51])for(const py of [-.5,.5]){
  const grid=[-1,-1+soft*2,1-soft*2,1]
  const vertex=(i:number,j:number):Vertex=>{
   const p=paneOnFloor(plan,side,px+grid[i]!*.5,py+grid[j]!*.49),edge=i%3===0||j%3===0
   // Above the rug's stitched rim and under every piece of furniture.
   return [p.x,.056,p.z,edge?0:py>0?.62:.9]
  }
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)g.quad(vertex(i,j),vertex(i+1,j),vertex(i+1,j+1),vertex(i,j+1))
 }
 return g.mesh('window-light',0xffd58e,{blending:T.AdditiveBlending})
}
// Four panes look out on one continuous view, drawn between the glint bars.
function outlook(plan:HousePlan,side:number,map:T.Texture){
 const at:number[]=[],uv:number[]=[]
 for(const px of [-.51,.51])for(const py of [-.5,.5])for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]] as const){
  const x=px+i*.445,y=py+j*.43
  at.push(x,y,0);uv.push(.5+x/2.05*.72,.5+y/2)
 }
 const geo=new T.BufferGeometry(),w=windowAt(plan,side)
 geo.setAttribute('position',new T.Float32BufferAttribute(at,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map}))
 mesh.name='window-view'
 mesh.position.set(w.x,w.y,w.z+.3525)
 return mesh
}
export type RoomPhase='day'|'dusk'|'night'
export const roomPhase=(hour:number):RoomPhase=>hour<6||hour>=19?'night':hour<8||hour>=16?'dusk':'day'
const beams={day:[0xffd58e,.36],dusk:[0xff9f58,.38],night:[0x8fb2ff,.1]} as const
export function roomLight(parent:T.Object3D,plan:HousePlan){
 const root=new T.Group(),beam=sunlight(plan)
 root.name='room-light'
 root.add(corners(plan),beam)
 parent.add(root)
 function phase(p:RoomPhase){
  beam.material.color.setHex(beams[p][0])
  beam.material.opacity=beams[p][1]
 }
 phase('day')
 return {phase,view:(maps:readonly [T.Texture,T.Texture])=>root.add(outlook(plan,-1,maps[0]),outlook(plan,1,maps[1]))}
}
// Every lamp that is on wears a soft halo, but only the first few cast real
// light. The order is fixed, so walking about never recompiles a material.
export const lampLimit=4
let halo:T.DataTexture|undefined
export function lampPools(root:T.Object3D){
 const glows=new Map<T.PointLight,T.Sprite>()
 return ()=>{
  let used=0
  const found:T.PointLight[]=[]
  root.traverseVisible(o=>{if(o instanceof T.PointLight)found.push(o)})
  for(const [light,sprite] of glows)sprite.visible=light.visible&&light.intensity>.1
  for(const light of found){
   let sprite=glows.get(light)
   if(!sprite){
    halo??=image(64,(x,y)=>[255,255,255,255*Math.max(0,1-Math.hypot(x,y))**2.2])
    sprite=new T.Sprite(new T.SpriteMaterial({map:halo,color:light.color,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
    sprite.name='lamp-halo'
    sprite.position.copy(light.position).setX(0)
    sprite.scale.setScalar(2.1)
    light.parent!.add(sprite)
    glows.set(light,sprite)
   }
   const on=light.intensity>.1
   sprite.visible=on
   sprite.material.opacity=Math.min(.34,light.intensity*.075)
   // Layers, not visibility: each lamp's own switch keeps driving the latter.
   light.layers.set(on&&used++<lampLimit?0:31)
  }
 }
}
// A stand lamp owns its shade material and one small pool of orange light.
export function lampGlow(){
 const shade=new T.MeshStandardMaterial({color:0xffb951,emissive:0xff9a3a,emissiveIntensity:.5,roughness:.83})
 const light=new T.PointLight(0xffa450,2,7,1.15)
 light.name='lamp-glow'
 light.position.set(0,1.05,.5)
 return {shade,light,dark(on:boolean){
  light.intensity=on?4.4:1
  shade.emissiveIntensity=on?1.15:.42
 }}
}
