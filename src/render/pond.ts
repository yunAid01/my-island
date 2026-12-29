import * as T from 'three'
import {softNormals} from './woodland.ts'
import {skyFor} from './daylight.ts'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {group} from './toys.ts'
import {basins,fryAt,rim,type Basin} from '../world/basins.ts'
import {suspension} from './ropeway.ts'
import {span,rise} from '../world/harbor.ts'
import type {Region} from '../world/terrain.ts'

export function fishingPool(parent:T.Object3D,id:Region,seed=0){
 const water=basins.filter(b=>b.id===id).map(b=>lake(parent,b))
 const bridge=suspension(parent,id,seed)
 return (t:number)=>{bridge?.(t);for(const update of water)update(t)}
}
function lake(parent:T.Object3D,site:Basin){
 const {x,z,r}=site
 const root=group(parent,x/span,site.y/rise,z/span)
 root.scale.set(1/span,1/rise,1/span)
 const depth=site.shallow?.12:site.id==='sky'?1.16:.29
 root.add(rimRocks(site,depth))
 if(lush.has(site.id))root.add(lilies(site))
 root.add(bankDetail(site))
 const disk=new T.CircleGeometry(r,104)
 const pos=disk.getAttribute('position')
 for(let i=1;i<pos.count;i++){
  const a=Math.atan2(pos.getX(i),-pos.getY(i)),d=rim(site,a)
  pos.setXY(i,d*Math.sin(a)*site.stretch,-d*Math.cos(a))
 }
 const surface=new T.Mesh(disk,new T.ShaderMaterial({
  transparent:site.shallow,depthWrite:!site.shallow,
  uniforms:{time:{value:0},tint:{value:new T.Color(site.tint)},skyTint:{value:skyFor(parent).tint}},
  vertexShader:'varying vec2 p; void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p;uniform float time;uniform vec3 tint,skyTint;
  void main(){
   float d=length(p);
   float bank=smoothstep(.77,1.,d);
   // Ripples come and go in drifting patches instead of an even grid of dashes.
   vec2 q=p*3.1+vec2(time*.11,-time*.07);
   float swell=.5+.5*sin(q.x*1.7+sin(q.y*2.3))*cos(q.y*1.3-sin(q.x*1.1+time*.2));
   float wave=sin(p.y*(58.+9.*sin(p.x*2.1))+sin(p.x*23.+time)*1.6+time*2.);
   float glints=smoothstep(.93,1.,wave)*smoothstep(.55,.95,swell)*smoothstep(.3,.9,sin(p.x*19.-p.y*7.-time*.7));
   float streak=sin(p.y*36.+sin(p.x*14.+time*.31)*1.8+time*.65);
   float crossing=sin(p.x*22.-p.y*13.+sin(p.y*9.)+time*.39);
   float caustic=pow(max(0.,.5+.5*streak*crossing),5.)*smoothstep(.52,.9,d);
   vec3 c=mix(tint*.39,tint,smoothstep(.15,.92,d));
   c=mix(c,tint*.84+vec3(.12,.16,.17),bank*.38);
   c+=(.14+.12*bank)*glints+.12*caustic+.18*smoothstep(.965,.99,d+.008*wave);
   gl_FragColor=vec4(c*skyTint,${site.shallow?'0.60':'1.'});
   #include <colorspace_fragment>
  }`
 }))
 surface.rotation.x=-Math.PI/2
 root.add(surface)
 // Keep one draw per pond. The body anchor must be the same point the net tests.
 const n=site.shallow?6:3
 const shoal=new T.InstancedMesh(fryShape,shadow,n*5)
 shoal.userData.basinKey=site.key
 shoal.name=site.shallow?'pond-fry-shallows':'pond-fry-deep'
 shoal.instanceMatrix.setUsage(T.DynamicDrawUsage)
 shoal.boundingSphere=new T.Sphere(new T.Vector3(),Math.max(1,site.stretch)*r+1)
 root.add(shoal)
 const joint=new T.Object3D(),part=new T.Object3D()
 function piece(index:number,x:number,z:number,w:number,h:number,angle:number){
  part.position.set(x,0,z);part.rotation.y=angle
  part.scale.set(w,.009,h)
  part.updateMatrix()
  shoal.setMatrixAt(index,part.matrix.premultiply(joint.matrix))
 }
 return (t:number)=>{
  surface.material.uniforms.time!.value=t
  for(let i=0;i<n;i++){
   const p=fryAt(site,i,t),j=i*5
   const beat=t*(8+i*.65)+i*2.4
   const flick=.46*Math.sin(beat-.65),fan=.16*Math.cos(beat)
   joint.position.set(p.x,.015,p.z)
   joint.rotation.y=Math.atan2(site.stretch*Math.sin(p.yaw),Math.cos(p.yaw))
   joint.scale.setScalar(.88+.071*(i%3))
   joint.updateMatrix()
   piece(j,0,0,.098,.246,0)
   for(let side=-1;side<=1;side+=2){
    const k=side<0?j+1:j+3
    piece(k,.082*side,-.022,.034,.084,side*(-.73+fan))
    const yaw=flick-side*.51
    piece(k+1,-.078*Math.sin(yaw),-.203-.078*Math.cos(yaw),.036,.11,yaw)
   }
  }
  shoal.instanceMatrix.needsUpdate=true
 }
}
const fryShape=new T.SphereGeometry(1,8,5)
const shadow=new T.MeshBasicMaterial({color:0x16454f})

// Rim stones: a few rounded boulders reused at different sizes and turns, each
// anchor with smaller pebbles beside it. Every rock is sunk into the bank, dark
// and wet at the waterline, paler where it dries, mossy on top where it is lush.
const lush=new Set<Region>(['home','amazon','squirrel'])
const boulders=[0,1,2,3].map(seed=>{
 const g=new T.IcosahedronGeometry(1,1),p=g.getAttribute('position'),v=new T.Vector3()
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i)
  const n=Math.sin(v.x*3.1+seed*1.7)*Math.cos(v.z*2.7-seed)+.6*Math.sin(v.y*4.3+v.x*1.9+seed*2.3)
  v.multiplyScalar(1+.13*n)
  v.y=v.y<-.2?-.2-(v.y+.2)*.15:v.y
  p.setXYZ(i,v.x*(1+.18*(seed%2)),v.y,v.z*(1-.12*(seed%3)))
 }
 return softNormals(g.index?g.toNonIndexed():g)
})
function rimRocks(site:Basin,depth:number){
 let seed=Math.round(site.x*31+site.z*17)>>>0
 const rnd=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
 const base=new T.Color(site.stone),wet=base.clone().multiplyScalar(.52),dry=base.clone().lerp(new T.Color(0xfff6e2),.32)
 const moss=new T.Color(0x6f9f45),tint=new T.Color(),parts:T.BufferGeometry[]=[],rocks:{angle:number,size:number,anchor:boolean}[]=[]
 const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler()
 function rock(a:number,out:number,size:number,anchor:boolean){
  const g=boulders[Math.floor(rnd()*4)]!.clone(),d=rim(site,a)+out
  const h=size*(site.shallow?.55:.75)*(.8+.4*rnd()),y=-.25*h-.04*depth
  q.setFromEuler(e.set(.2*(rnd()-.5),rnd()*6.3,.2*(rnd()-.5)))
  m.compose(new T.Vector3(site.stretch*d*Math.sin(a),y,d*Math.cos(a)),q,new T.Vector3(size,h,size*(.75+.4*rnd())))
  g.applyMatrix4(m)
  const p=g.getAttribute('position'),n=g.getAttribute('normal'),rgb=new Float32Array(p.count*3),grain=.92+.16*rnd()
  for(let i=0;i<p.count;i++){
   const t=T.MathUtils.smoothstep(p.getY(i),-.02,y+h*.9)
   tint.copy(wet).lerp(dry,t).multiplyScalar(grain*(.94+.08*Math.sin(p.getX(i)*23+p.getZ(i)*19)))
   if(lush.has(site.id)&&n.getY(i)>.55&&t>.6)tint.lerp(moss,.55*T.MathUtils.smoothstep(n.getY(i),.55,.95))
   tint.toArray(rgb,3*i)
  }
  g.setAttribute('color',new T.BufferAttribute(rgb,3))
  parts.push(g);rocks.push({angle:a,size,anchor})
 }
 for(let a=rnd()*.4;a<2*Math.PI-.15;a+=site.shallow?.38+.32*rnd():.3+.28*rnd()){
  const size=((site.shallow?.24:.3)+.22*rnd())*(1+site.r/14)
  rock(a,.05*rnd(),size,true)
  for(let k=0;k<(rnd()<.7?2:1);k++)rock(a+(rnd()-.5)*.28,(rnd()<.5?-.12:.18)+.06*rnd(),size*(.32+.25*rnd()),false)
 }
 const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness:.78}))
 for(const g of parts)g.dispose()
 mesh.name='pond-rim-rocks'
 mesh.castShadow=mesh.receiveShadow=true
 mesh.userData.rocks=rocks
 return mesh
}
// Notched lily pads float in the calmer shallows, a few carrying a bloom.
function lilies(site:Basin){
 let seed=Math.round(site.x*7+site.z*13+5)>>>0
 const rnd=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
 const parts:T.BufferGeometry[]=[],green=[0x4f9a45,0x66ad4c,0x3f8a43],tint=new T.Color()
 const paint=(g:T.BufferGeometry,c:number,rim=0)=>{
  const p=g.getAttribute('position'),rgb=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){tint.setHex(c).multiplyScalar(1-rim*Math.min(1,Math.hypot(p.getX(i),p.getZ(i))));tint.toArray(rgb,3*i)}
  g.setAttribute('color',new T.BufferAttribute(rgb,3))
  return g
 }
 const count=site.shallow?7:4
 for(let i=0;i<count;i++){
  const a=i*2.4+rnd(),d=rim(site,a)*(.55+.3*rnd()),size=.17+.1*rnd()
  const x=site.stretch*d*Math.sin(a),z=d*Math.cos(a)
  const pad=new T.CircleGeometry(size,14,.35,2*Math.PI-.7).rotateX(-Math.PI/2).rotateY(rnd()*6.3)
  pad.translate(x,.012+.002*i,z)
  parts.push(paint(pad.toNonIndexed(),green[i%3]!,-.25))
  if(i%3===0){
   for(let k=0;k<5;k++){
    const petal=new T.ConeGeometry(.035,.09,4).rotateZ(.75).rotateY(k*1.257).translate(x,.05,z)
    parts.push(paint(petal.toNonIndexed(),k%2?0xffd1e0:0xfff2f6))
   }
   parts.push(paint(new T.SphereGeometry(.022,6,4).translate(x,.075,z).toNonIndexed(),0xffd34f))
  }
 }
 for(const g of parts)if(!g.getAttribute('normal'))g.computeVertexNormals()
 for(const g of parts){g.deleteAttribute('uv')}
 const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness:.6,side:T.DoubleSide}))
 mesh.name='pond-lilies'
 mesh.receiveShadow=true
 return mesh
}

// Small groups of region-specific bank flora / mineral fins stay inside
// the existing basin edge. No extra playable land or collision is introduced.
const shoreline:Record<Region,readonly [number,number,number]>={
 home:[0x698445,0x94b965,0x845a37],amazon:[0x3d7653,0x75a34f,0xc89949],
 squirrel:[0x7d8740,0xc7ac52,0x8c6844],desert:[0x7c9553,0xbec982,0xa47d46],
 ice:[0x8cc9e2,0xe1f7ff,0xa9d7ed],sky:[0x9fddeb,0xe5f9f6,0x95c6e0],
 lava:[0x69505c,0xcd8770,0x9b6f6f],moon:[0x6e67a9,0xb4a4e9,0x9582c5],
 deep:[0x8773ae,0xdba3cf,0x9470b7]
}
function bankDetail(site:Basin){
 const [dark,bright,stem]=shoreline[site.id],organic=lush.has(site.id)||site.id==='desert'
 const points:number[]=[],colors:number[]=[],color=new T.Color()
 function tri(a:T.Vector3,b:T.Vector3,c:T.Vector3,tint:number){
  for(const p of [a,b,c]){points.push(p.x,p.y,p.z);color.setHex(tint).multiplyScalar(.84+Math.min(.22,p.y*.34));colors.push(color.r,color.g,color.b)}
 }
 // These surface ribbons sit at the inner edge of the existing rock ring.
 // Folded blades and crystal fins have thickness in silhouette, unlike billboards.
 const groups=site.shallow?5:4
 for(let i=0;i<groups;i++){
  const a=i*Math.PI*2/groups+.27+.13*Math.sin(site.x+i*2.7)
  for(let j=0;j<3;j++){
   const yaw=a+(j-1)*.045,d=rim(site,yaw)*(.865+.012*j)
   const x=site.stretch*d*Math.sin(yaw),z=d*Math.cos(yaw)
   const height=(organic?.3:.29)+.16*(1+Math.sin(i*2.4+j*1.9))*.5
   const w=organic?.045:.09
   const lean=organic?.13:.06
   const o=new T.Vector3(x,.008,z),m=o.clone().add(new T.Vector3(Math.sin(a)*lean*.25,height*.45,Math.cos(a)*lean*.25))
   const tip=o.clone().add(new T.Vector3(Math.sin(a)*lean,height,Math.cos(a)*lean))
   const side=new T.Vector3(Math.cos(a)*w,0,-Math.sin(a)*w)
   const front=m.clone().add(new T.Vector3(Math.sin(a)*w*.62,0,Math.cos(a)*w*.62))
   const left=m.clone().add(side),right=m.clone().sub(side)
   tri(o,left,front,dark);tri(o,front,right,stem)
   tri(left,tip,front,bright);tri(front,tip,right,dark)
   tri(o,right,left,dark);tri(left,right,tip,bright)
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.computeVertexNormals()
 const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:organic?.84:.56,side:T.DoubleSide}))
 mesh.name='pond-bank-detail'
 mesh.receiveShadow=true
 return mesh
}
