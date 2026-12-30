import {unit as clamp} from '../../../world/smooth.ts'
import * as T from 'three'

// Ground, rock and ice for the fishing arena, shaped from noise so that no two
// edges repeat. Everything is painted into the vertices and needs no texture.
const hash=(x:number,y:number,z:number)=>{const v=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return v-Math.floor(v)}
const smooth=(t:number)=>t*t*(3-2*t),mix=(a:number,b:number,t:number)=>a+(b-a)*t
export {clamp}
export function noise(x:number,y:number,z:number){
 const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=smooth(x-i),v=smooth(y-j),w=smooth(z-k)
 const row=(b:number,c:number)=>mix(hash(i,b,c),hash(i+1,b,c),u),sheet=(c:number)=>mix(row(j,c),row(j+1,c),v)
 return mix(sheet(k),sheet(k+1),w)*2-1
}
const rough=(x:number,y:number,z:number)=>noise(x,y,z)*.6+noise(x*2.1,y*2.1,z*2.1)*.28+noise(x*4.3,y*4.3,z*4.3)*.12
export type Skin={sand:number,grass:number,deepGrass:number,rock:number}
export type Spot={x:number,z:number,r:number}
export type Land={geometry:T.BufferGeometry,height:(x:number,z:number)=>number}
const tone=new T.Color(),other=new T.Color()

// A piece of coast: beach at the water line, turf above it, bare rock where it
// is steep, and soft shade under each planted spot.
export function coast(x:number,z:number,wide:number,deep:number,top:number,skin:Skin,seed:number,spots:readonly Spot[]=[],cells=52):Land{
 const height=(px:number,pz:number)=>{
  const u=(px-x)/wide,v=(pz-z)/deep,edge=1-(Math.abs(u)**2.6+Math.abs(v)**2.6)**(1/2.6)+.13*noise(px*.23+seed,0,pz*.23)+.05*noise(px*.8,seed,pz*.8)
  const beach=clamp(edge/.16),rise=smooth(clamp((edge-.1)/.34))
  return -2.4+2.62*beach+(top+.42*top*noise(px*.12,seed*3,pz*.12))*rise+.09*noise(px*.9,seed,pz*.9)*rise
 }
 const g=new T.PlaneGeometry(wide*2.16,deep*2.16,cells,Math.max(12,Math.round(cells*Math.min(1,deep/wide*1.5))));g.rotateX(-Math.PI/2);g.translate(x,0,z)
 const p=g.attributes.position!,color=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i++)p.setY(i,height(p.getX(i),p.getZ(i)))
 g.computeVertexNormals()
 for(let i=0;i<p.count;i++){
  const px=p.getX(i),py=p.getY(i),pz=p.getZ(i),steep=clamp((.86-g.attributes.normal!.getY(i))*5)
  tone.setHex(skin.sand).lerp(other.setHex(skin.grass).lerp(tone.clone().setHex(skin.deepGrass),clamp(.5+.9*noise(px*.5,seed,pz*.5))),clamp((py-.34)*3.4)).lerp(other.setHex(skin.rock),steep*clamp((py-.2)*2)*.8)
  let light=1+.07*noise(px*2.3,1,pz*2.3)
  for(const s of spots)light*=1-.34*clamp(1-Math.hypot(px-s.x,pz-s.z)/s.r)
  tone.multiplyScalar(light*(py<.06?.78:1)).toArray(color,i*3)
 }
 g.setAttribute('color',new T.BufferAttribute(color,3))
 return {geometry:g,height}
}
// Weathered stone: rounded mass, cut ledges, a mossy or snowy crown.
export function crag(w:number,h:number,d:number,stone:number,crown:number,seed:number,ledges=3,detail=30){
 const g=new T.SphereGeometry(1,detail,Math.round(detail*.66)),p=g.attributes.position!,v=new T.Vector3(),color=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i)
  const push=1+.3*rough(v.x*1.5+seed,v.y*1.5,v.z*1.5)+.05*rough(v.x*6,v.y*6+seed,v.z*6)
  v.multiplyScalar(push)
  // Square the shoulders, then terrace the height.
  const s=Math.max(.001,Math.hypot(v.x,v.z)),square=Math.min(1.16,s/Math.max(Math.abs(v.x),Math.abs(v.z),.001)**.35/s**.65)
  const step=v.y*ledges,flat=Math.floor(step)+smooth(smooth(step-Math.floor(step)))
  p.setXYZ(i,v.x*square*w,mix(v.y,flat/ledges,.62)*h,v.z*square*d)
 }
 g.computeVertexNormals()
 const n=g.attributes.normal!
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),band=.5+.5*Math.sin(y/h*9+2*noise(x*.6,seed,z*.6))
  tone.setHex(stone).multiplyScalar(.74+.34*band*.6+.14*noise(x*2/w,y*2/h,z*2/d)).lerp(other.setHex(crown),clamp((n.getY(i)-.62)*4)*clamp(y/h*3+.4))
  tone.multiplyScalar(clamp(.66+.5*(y/h+.5))).toArray(color,i*3)
 }
 g.setAttribute('color',new T.BufferAttribute(color,3))
 return g
}
// A mountain with gullies running down its sides. `melt` glows in the gullies.
export function mountain(radius:number,tall:number,rock:number,foot:number,melt:number|undefined,seed:number,crater=.17){
 const g=new T.CylinderGeometry(1,1,1,72,26,true),p=g.attributes.position!,color=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i++){
  const u=p.getY(i)+.5,a=Math.atan2(p.getZ(i),p.getX(i)),gully=Math.abs(Math.sin(a*4.5+seed+1.3*Math.sin(u*5+a*2)))
  const slope=mix(1,crater,1-(1-u)**1.75),r=radius*slope*(1+.1*rough(Math.cos(a)*2+seed,u*3,Math.sin(a)*2)+.09*(gully-.6)*(1-u*.6))
  p.setXYZ(i,Math.cos(a)*r,u*tall*(1+(u>.9?.05*noise(a*3,seed,0):0)),Math.sin(a)*r)
  const stream=melt===undefined?0:clamp((.13-gully)*14)*clamp((u-.24)*3)
  tone.setHex(foot).lerp(other.setHex(rock),clamp(u*2.2)).multiplyScalar(.72+.34*gully+.1*noise(a*6,u*9,seed))
  if(melt!==undefined)tone.lerp(other.setHex(melt).multiplyScalar(1.5),Math.max(stream,u>.985?1:0))
  tone.toArray(color,i*3)
 }
 g.computeVertexNormals();g.setAttribute('color',new T.BufferAttribute(color,3))
 return g
}
