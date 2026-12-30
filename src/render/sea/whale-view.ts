import * as T from 'three'
import type {WhaleSpec} from '../../world/nature/whale-sightings.js'
import type {WhaleSite} from '../../world/nature/whale-site.ts'
const swimSeconds=6.2
const tint=(c:number,f:number)=>new T.Color(c).multiplyScalar(f)
function latheBody(spec:WhaleSpec){
 // A custom silhouette along the Z axis; the tail narrows into a separate fluke joint.
 const dolphin=spec.key==='river-dolphin',beluga=spec.key==='beluga',sperm=spec.key==='sperm-whale'
 const rings=[[-.48,.030,.032],[-.34,.066,.070],[-.17,.105,.11],[.01,.138,.14],[.19,.141,.148],[.35,sperm?.145:.112,sperm?.135:.117],[.43,dolphin?.055:.087,dolphin?.052:.084],[.5,dolphin?.025:.013,.022]] as const
 const points:number[]=[],indices:number[]=[],count=20
 for(const [z,w,h] of rings)for(let j=0;j<count;j++){
  const a=Math.PI*2*j/count;points.push(w*Math.cos(a),h*Math.sin(a),z)
 }
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<count;j++){
  const a=i*count+j,b=i*count+(j+1)%count;indices.push(a,b,b+count,a,b+count,a+count)
 }
 const rear=points.length/3;points.push(0,0,rings[0]![0]);const front=points.length/3;points.push(0,0,rings.at(-1)![0])
 for(let j=0;j<count;j++){indices.push(rear,(j+1)%count,j,front,(rings.length-1)*count+j,(rings.length-1)*count+(j+1)%count)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);g.computeVertexNormals()
 const colors=new Float32Array(points.length),back=new T.Color(spec.color),belly=back.clone().lerp(new T.Color(beluga?0xe9f5ee:0xc1d4c7),.75)
 for(let i=0;i<points.length/3;i++)back.clone().lerp(belly,Math.max(0,Math.min(1,-points[3*i+1]!/.085))).toArray(colors,i*3)
 g.setAttribute('color',new T.BufferAttribute(colors,3));return g
}
function flap(poly:readonly (readonly [number,number])[],thick:number,mat:T.Material){
 const path=new T.Shape();poly.forEach(([x,z],i)=>i?path.lineTo(x,z):path.moveTo(x,z));path.closePath()
 const g=new T.ExtrudeGeometry(path,{depth:thick,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:1,steps:1,curveSegments:6});g.rotateX(Math.PI/2)
 return new T.Mesh(g,mat)
}
export function whaleModel(spec:WhaleSpec){
 const root=new T.Group(),body=new T.Group(),tail=new T.Group(),fins:T.Mesh[]=[]
 root.add(body);root.scale.setScalar(spec.size);root.name='whale-sighting-model'
 const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,side:T.DoubleSide}),finMat=new T.MeshStandardMaterial({color:tint(spec.color,.83),roughness:.69})
 body.add(new T.Mesh(latheBody(spec),skin));tail.position.z=-.46;body.add(tail)
 const fluke=flap([[-.01,0],[-.13,-.095],[-.26,-.085],[-.20,.036],[-.06,.065],[0,.038],[.06,.065],[.20,.036],[.26,-.085],[.13,-.095],[.01,0]],.012,finMat);tail.add(fluke)
 for(const side of [-1,1]){
  const f=flap([[0,0],[side*.16,-.05],[side*.25,-.20],[side*.17,-.15],[0,-.12]],.018,finMat)
  f.position.set(side*.10,-.052,.11);body.add(f);fins.push(f)
  const eye=new T.Mesh(new T.SphereGeometry(.012,8,5),new T.MeshBasicMaterial({color:0x173944}));eye.position.set(side*.106,.015,.34);body.add(eye)
 }
 if(spec.key!=='beluga'){
  const dorsal=flap([[0,0],[.075,-.022],[.057,.033],[.028,.047],[0,.025]],.009,finMat);dorsal.rotation.z=Math.PI/2;dorsal.position.set(0,.1,-.09);body.add(dorsal)
 }
 return {root,body,tail,fins,pose(t:number){tail.rotation.x=.34*Math.sin(t*3.8);fins.forEach((f,i)=>{f.rotation.z=(i?1:-1)*(.18+.17*Math.sin(t*3.8+.4))});body.rotation.x=.065*Math.sin(t*3.8)}}
}
export function whaleEncounterView(scene:T.Object3D){
 const host=new T.Group();host.name='wild-whale-encounter';scene.add(host);host.visible=false
 const models=new Map<string,ReturnType<typeof whaleModel>>(),spray=new T.InstancedMesh(new T.SphereGeometry(.045,6,4),new T.MeshBasicMaterial({color:0xe6ffff,transparent:true,opacity:.78,depthWrite:false}),10),d=new T.Object3D()
 host.add(spray);spray.instanceMatrix.setUsage(T.DynamicDrawUsage);spray.frustumCulled=false;spray.count=0
 let active:{spec:WhaleSpec,site:WhaleSite,start:number,model:ReturnType<typeof whaleModel>}|undefined
 function clear(){host.visible=false;if(active)active.model.root.visible=false;active=undefined;spray.count=0}
 function start(spec:WhaleSpec,site:WhaleSite,t:number){
  if(active||![site.x,site.y,site.z,site.yaw,t].every(Number.isFinite))return false
  let model=models.get(spec.key);if(!model){model=whaleModel(spec);models.set(spec.key,model);host.add(model.root)}
  model.root.visible=true;host.visible=true;active={spec,site,start:t,model};return true
 }
 function frame(t:number){
  if(!active)return false
  const {spec,site,start,model}=active,u=Math.max(0,(t-start)/swimSeconds)
  if(u>=1){clear();return false}
  const swim=spec.water==='sea'||spec.water==='lake',arch=Math.sin(Math.PI*u),dy=swim?-spec.size*.18+spec.size*.20*arch:.22*Math.sin(t*1.1)
  const travel=(u-.5)*2.25,dx=Math.sin(site.yaw),dz=Math.cos(site.yaw)
  host.position.set(site.x+dx*travel,site.y+dy,site.z+dz*travel);host.rotation.y=site.yaw
  model.pose(t);if(swim&&u>.60){model.body.rotation.x+=.42*Math.sin(Math.PI*Math.min(1,(u-.60)/.40))}spray.count=0
  if(swim&&u>.27&&u<.68){
   for(let i=0;i<10;i++){
    const q=((u-.27)*3.4+i*.07)%1,a=2.39996*i,r=.10+q*.48
    d.position.set(r*Math.cos(a),spec.size*.10+Math.sin(Math.PI*q)*(.55+spec.size*.06),spec.size*.27+r*Math.sin(a));d.scale.setScalar(.8+.6*(1-q));d.updateMatrix();spray.setMatrixAt(i,d.matrix)
   }
   spray.count=10;spray.instanceMatrix.needsUpdate=true
  }
  return true
 }
 return {start,frame,clear,busy:()=>!!active,root:host}
}
