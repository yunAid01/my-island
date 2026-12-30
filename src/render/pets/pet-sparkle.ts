import * as T from 'three'
import {petalForm,stampForm} from '../wardrobe/season-motifs.ts'

// What a ruby trail leaves behind a walking pet: hearts that float, petals
// that flutter down, stardust and bubbles. One small instanced draw a kind.
const cap=72
const kinds=[
 {form:()=>stampForm('heart'),colors:[0xff7f9f,0xffb0c4,0xf2577d],size:.15,life:1.7,up:.62,fall:0,glow:.25},
 {form:()=>petalForm(),colors:[0xffc6d6,0xffe3ea,0xf7a3bd],size:.17,life:2.2,up:.75,fall:.72,glow:.12},
 {form:()=>stampForm('spark'),colors:[0xffe27a,0xfff6cf,0xffc94f],size:.155,life:1.4,up:.42,fall:.18,glow:.9},
 {form:()=>new T.SphereGeometry(1,14,10),colors:[0xbfeaff,0xe3ccff,0xffd3ea],size:.135,life:2,up:.5,fall:0,glow:.35}
] as const
type Bit={x:number,y:number,z:number,vx:number,vz:number,age:number,life:number,size:number,spin:number,color:number}
export function petSparkles(scene:T.Object3D){
 const draws=new Map<number,{mesh:T.InstancedMesh,bits:Bit[]}>(),last=new WeakMap<T.Object3D,{x:number,z:number,left:number,rest:number}>()
 const at=new T.Vector3(),dummy=new T.Object3D(),tint=new T.Color()
 function draw(kind:number){
  let d=draws.get(kind)
  if(!d){
   const k=kinds[kind]!,bubble=kind===3
   const mesh=new T.InstancedMesh(k.form(),new T.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:k.glow*.3,roughness:bubble?.12:.7,...(bubble?{transparent:true,opacity:.6,depthWrite:false}:{side:T.DoubleSide})}),cap)
   mesh.name='pet-trail-'+kind;mesh.frustumCulled=false;mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.setColorAt(0,tint.set(0xffffff))
   scene.add(mesh);draws.set(kind,d={mesh,bits:[]})
  }
  return d
 }
 function drop(kind:number,big=1){
  const {bits}=draw(kind),k=kinds[kind]!;if(bits.length>=cap)bits.shift()
  const a=Math.random()*Math.PI*2,r=.26+.3*Math.random()
  bits.push({x:at.x+r*Math.cos(a),y:at.y+.12+.45*Math.random(),z:at.z+r*Math.sin(a),vx:.14*Math.cos(a),vz:.14*Math.sin(a),age:0,life:k.life*(.8+.4*Math.random()),size:big*k.size*(.75+.5*Math.random()),spin:Math.random()*6.3,color:k.colors[Math.floor(Math.random()*3)]!})
 }
 // `lively` keeps a pet on a turntable sparkling as if it walked.
 function leave(kind:number,pets:readonly T.Object3D[],dt:number,lively=false){
  if(kind<0||!kinds[kind])return
  for(const root of pets){
   if(!root.visible)continue
   root.getWorldPosition(at);const old=last.get(root)
   if(!old){last.set(root,{x:at.x,z:at.z,left:.2,rest:1});continue}
   const step=lively?dt*1.5:Math.hypot(at.x-old.x,at.z-old.z);old.x=at.x;old.z=at.z
   if(step>2)continue
   old.left-=step;old.rest=step>.002?1.6:old.rest-dt
   if(old.left<=0){old.left=.26;drop(kind)}else if(old.rest<=0){old.rest=1.3+Math.random();drop(kind,.8)}
  }
 }
 function tick(dt:number){
  for(const [kind,{mesh,bits}] of draws){
   const k=kinds[kind]!;let n=0
   for(let i=bits.length-1;i>=0;i--){const b=bits[i]!;b.age+=dt;if(b.age>=b.life)bits.splice(i,1)}
   mesh.visible=bits.length>0
   for(const b of bits){
    const t=b.age,q=t/b.life,sway=kind===1?.16*Math.sin(t*4+b.spin):.05*Math.sin(t*3+b.spin)
    // Rise quickly, then drift; petals turn and come back down.
    const y=b.y+k.up*(1-Math.exp(-2.4*t))-k.fall*t*t*.32
    dummy.position.set(b.x+b.vx*t+sway,Math.max(b.y-.05,y),b.z+b.vz*t)
    if(kind===1)dummy.rotation.set(b.spin+t*2.6,b.spin*2+t*1.7,t*2.1);else dummy.rotation.set(0,.6*Math.sin(b.spin+t*2.2),kind===2?b.spin+t*1.4:.22*Math.sin(t*3+b.spin))
    const pop=Math.min(1,q*7),end=kind===3?(q>.93?1+(q-.93)*6:1)*(q>.985?0:1):1-Math.max(0,(q-.6)/.4)**2
    dummy.scale.setScalar(Math.max(.0001,b.size*pop*end));dummy.updateMatrix()
    mesh.setMatrixAt(n,dummy.matrix);mesh.setColorAt(n,tint.set(b.color));n++
   }
   mesh.count=n;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  }
 }
 return {leave,tick}
}
