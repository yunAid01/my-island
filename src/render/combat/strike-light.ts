import * as T from 'three'
import {contact} from '../../world/combat/beat.ts'

const marks=14,cuts=3,shards=11,pale=new T.Color(0xffffff),glow=new T.Color(0xffd76a),deep=new T.Color(0xff9a5a)
// A ball of soft points reads as a burst from every side, so nothing has to face the camera.
const spiky=()=>{const g=new T.IcosahedronGeometry(1,1),p=g.getAttribute('position'),v=new T.Vector3(),seat=new T.IcosahedronGeometry(1,0).getAttribute('position')
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);let tip=false;for(let j=0;j<seat.count;j++)if(Math.hypot(seat.getX(j)-v.x,seat.getY(j)-v.y,seat.getZ(j)-v.z)<.02)tip=true
  v.multiplyScalar(tip?1:.42);p.setXYZ(i,v.x,v.y,v.z)}
 return g}
/** The streak behind an edge and the burst where it bites: two draws, both only while a blow lasts. */
export function strikeLight(scene:T.Object3D){
 const rows=(marks-1)*cuts+1,spots=new Float32Array(rows*6),shade=new Float32Array(rows*6),geo=new T.BufferGeometry(),index:number[]=[]
 for(let i=0;i<rows-1;i++){const a=i*2;index.push(a,a+2,a+1,a+1,a+2,a+3)}
 geo.setAttribute('position',new T.BufferAttribute(spots,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('color',new T.BufferAttribute(shade,3).setUsage(T.DynamicDrawUsage));geo.setIndex(index)
 const streak=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false,fog:false}))
 const burst=new T.InstancedMesh(spiky(),new T.MeshBasicMaterial({toneMapped:false,fog:false}),shards)
 streak.name='strike-streak';burst.name='strike-burst';streak.frustumCulled=burst.frustumCulled=false;streak.visible=burst.visible=false;streak.renderOrder=6
 for(let i=0;i<shards;i++)burst.setColorAt(i,i===0?pale:i%3?glow:deep)
 scene.add(streak,burst)
 const trail:{tip:T.Vector3,heel:T.Vector3,age:number}[]=[],spot=new T.Vector3(),away=new T.Vector3(),one=new T.Object3D(),a=new T.Vector3(),b=new T.Vector3()
 let bit=-1,timer:ReturnType<typeof setTimeout>|undefined
 const mix=(out:T.Vector3,key:'tip'|'heel',i:number,u:number)=>{
  const q=(j:number)=>trail[Math.min(trail.length-1,Math.max(0,j))]![key],p0=q(i-1),p1=q(i),p2=q(i+1),p3=q(i+2),u2=u*u,u3=u2*u
  for(const k of ['x','y','z'] as const)out[k]=.5*(2*p1[k]+(p2[k]-p0[k])*u+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*u2+(3*p1[k]-p0[k]-3*p2[k]+p3[k])*u3)
  return out
 }
 function hide(){streak.visible=burst.visible=false}
 return {
  begin(){trail.length=0;bit=-1;hide();clearTimeout(timer);timer=setTimeout(hide,1000)},
  /** Remembers where the edge is, in the scene's own space. */
  edge(tip:T.Vector3,heel:T.Vector3,age:number){
   if(age>.1&&age<.42){if(trail.length>=marks)trail.shift();trail.push({tip:tip.clone(),heel:heel.clone(),age})}
   while(trail.length&&age-trail[0]!.age>.13)trail.shift()
   const n=trail.length;streak.visible=n>2
   if(!streak.visible)return
   const last=(n-1)*cuts
   for(let i=0;i<=last;i++){
    const j=Math.min(n-2,Math.floor(i/cuts)),u=i/cuts-j,fade=(i/last)**1.7*(1-T.MathUtils.smoothstep(age,.33,.46))
    mix(a,'tip',j,u);mix(b,'heel',j,u);b.lerp(a,.35)
    a.toArray(spots,i*6);b.toArray(spots,i*6+3)
    shade[i*6]=.95*fade;shade[i*6+1]=.93*fade;shade[i*6+2]=.78*fade;shade[i*6+3]=.12*fade;shade[i*6+4]=.2*fade;shade[i*6+5]=.26*fade
   }
   geo.setDrawRange(0,last*6);geo.getAttribute('position').needsUpdate=geo.getAttribute('color').needsUpdate=true
  },
  bite(at:T.Vector3,push:T.Vector3){spot.copy(at);away.copy(push);bit=contact},
  spark(age:number,big:number){
   const u=(age-bit)/.42;burst.visible=bit>=0&&u>=0&&u<1
   if(!burst.visible)return
   for(let i=0;i<shards;i++){
    const r=i*2.4,fly=1-(1-u)**3
    if(i===0){one.position.copy(spot);one.scale.setScalar(big*(u<.12?.28+2.2*u:.54*Math.max(0,1-(u-.12)/.5)));one.rotation.set(.4,u*2,.3)}
    else{
     const wide=.35+.16*(i%4)
     one.position.set(spot.x+(away.x*.9+Math.sin(r)*wide*1.5)*fly*big,spot.y+(away.y+.25+Math.cos(r)*wide*1.2)*fly*big-.9*u*u,spot.z+(away.z*.9+Math.cos(r*1.7)*wide*1.5)*fly*big)
     one.scale.setScalar(big*(.1+.035*(i%3))*(1-u*u));one.rotation.set(r+u*7,r*2,u*9)
    }
    one.updateMatrix();burst.setMatrixAt(i,one.matrix)
   }
   burst.instanceMatrix.needsUpdate=true
  },
  hide
 }
}
