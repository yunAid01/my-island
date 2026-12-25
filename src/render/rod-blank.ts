import * as T from 'three'

// The bending part of a fishing rod: a jointed bamboo blank with thread wraps,
// line guides hanging below it and the line running from the reel to the tip.
// One tube is reshaped along the solved curve, so joints never open up.
const sides=9,wraps=[.2,.42,.62,.79,.91] as const,nodes=[.31,.52,.71] as const
const brass=0xf0b04a,red=0xe4503f,cream=0xfff3d6,tipColor=0xfff7dc
type Ring={u:number,r:number,paint:'blank'|'node'|'wrap'|'tip'}
const radius=(u:number)=>.0365*(1-u)**1.15+.0095
function profile(){
 const rings:Ring[]=[]
 const add=(u:number,k:number,paint:Ring['paint'])=>rings.push({u,r:radius(u)*k,paint})
 for(let i=0;i<=22;i++)if(![...nodes,...wraps].some(u=>Math.abs(u-i/22)<.02))add(i/22,1,i===22?'tip':'blank')
 for(const n of nodes){add(n-.014,1.03,'blank');add(n-.003,1.2,'blank');add(n-.003,1.21,'node');add(n+.003,1.21,'node');add(n+.003,1.2,'blank');add(n+.014,1.03,'blank')}
 for(const w of wraps){add(w-.018,1,'blank');add(w-.018,1.12,'wrap');add(w-.012,1.24,'wrap');add(w+.012,1.24,'wrap');add(w+.018,1.12,'wrap');add(w+.018,1,'blank')}
 // Rows at one spot keep their order of writing, so a colour changes crisply.
 return rings.map((ring,i)=>({ring,i})).sort((a,b)=>a.ring.u-b.ring.u||a.i-b.i).map(x=>x.ring)
}
export const rodRings=profile()
export const rodGuides=wraps
const guide=new T.TorusGeometry(1,.2,6,14)
const lineSides=4,stops=wraps.length+2

export function rodBlank(parent:T.Object3D,color:number,reel=new T.Vector3(0,-.2,.07)){
 const rows=rodRings.length,count=rows*sides+1+stops*lineSides
 const position=new Float32Array(count*3),normal=new Float32Array(count*3),paint=new Float32Array(count*3),index:number[]=[]
 for(let i=0;i<rows-1;i++)for(let k=0;k<sides;k++){
  const a=i*sides+k,b=i*sides+(k+1)%sides
  index.push(a,b,a+sides,b,b+sides,a+sides)
 }
 const cap=rows*sides
 for(let k=0;k<sides;k++)index.push(cap-sides+k,cap-sides+(k+1)%sides,cap)
 for(let i=0;i<stops-1;i++)for(let k=0;k<lineSides;k++){
  const a=cap+1+i*lineSides+k,b=cap+1+i*lineSides+(k+1)%lineSides
  index.push(a,b,a+lineSides,b,b+lineSides,a+lineSides)
 }
 const geometry=new T.BufferGeometry()
 const place=new T.BufferAttribute(position,3).setUsage(T.DynamicDrawUsage),face=new T.BufferAttribute(normal,3).setUsage(T.DynamicDrawUsage),tint=new T.BufferAttribute(paint,3)
 geometry.setAttribute('position',place);geometry.setAttribute('normal',face);geometry.setAttribute('color',tint);geometry.setIndex(index)
 const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.56}))
 mesh.name='rod-blank';mesh.castShadow=true;mesh.frustumCulled=false
 const eyes=new T.InstancedMesh(guide,new T.MeshStandardMaterial({color:brass,roughness:.34,metalness:.25}),wraps.length)
 eyes.name='rod-guides';eyes.frustumCulled=false
 parent.add(mesh,eyes)
 const shade=new T.Color()
 function recolor(next:number){
  const put=(i:number,c:number,dim=1)=>{shade.setHex(c).multiplyScalar(dim);shade.toArray(paint,i*3)}
  rodRings.forEach((ring,i)=>{for(let k=0;k<sides;k++)put(i*sides+k,ring.paint==='wrap'?red:ring.paint==='tip'?tipColor:next,ring.paint==='node'?.55:1)})
  put(cap,tipColor)
  for(let i=cap+1;i<count;i++)put(i,cream)
  tint.needsUpdate=true
 }
 recolor(color)
 const at=new T.Vector3(),along=new T.Vector3(),up=new T.Vector3(),side=new T.Vector3(),n=new T.Vector3(),slot=new T.Object3D(),basis=new T.Matrix4()
 const thread=Array.from({length:stops},()=>new T.Vector3())
 // Catmull-Rom through the solved joints, with its slope.
 function sample(p:readonly T.Vector3[],u:number){
  const last=p.length-1,x=Math.min(u,1)*last,i=Math.min(last-1,Math.floor(x)),t=x-i
  const b=p[i]!,c=p[i+1]!,a=p[i-1],d=p[i+2]
  for(const k of ['x','y','z'] as const){
   const m0=a?(c[k]-a[k])/2:c[k]-b[k],m1=d?(d[k]-b[k])/2:c[k]-b[k],t2=t*t,t3=t2*t
   at[k]=(2*t3-3*t2+1)*b[k]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*c[k]+(t3-t2)*m1
   along[k]=(6*t2-6*t)*b[k]+(3*t2-4*t+1)*m0+(-6*t2+6*t)*c[k]+(3*t2-2*t)*m1
  }
  along.normalize()
 }
 // points: evenly spaced joints from the hand to the tip. right: the side axis
 // of the hand, so the guides stay under the rod whichever way it leans.
 function bend(points:readonly T.Vector3[],right:T.Vector3){
  const frame=(u:number)=>{sample(points,u);up.crossVectors(along,right).normalize();side.crossVectors(up,along).normalize()}
  rodRings.forEach((ring,i)=>{
   frame(ring.u)
   for(let k=0;k<sides;k++){
    const a=k/sides*Math.PI*2,j=(i*sides+k)*3
    n.copy(side).multiplyScalar(Math.cos(a)).addScaledVector(up,Math.sin(a)).toArray(normal,j)
    for(let q=0;q<3;q++)position[j+q]=at.getComponent(q)+n.getComponent(q)*ring.r
   }
  })
  at.addScaledVector(along,.006).toArray(position,cap*3);along.toArray(normal,cap*3)
  frame(0)
  thread[0]!.copy(at).addScaledVector(side,reel.x).addScaledVector(up,reel.y).addScaledVector(along,reel.z)
  wraps.forEach((u,i)=>{
   frame(u)
   const size=.034-.021*u,drop=radius(u)*1.15+size
   slot.position.copy(at).addScaledVector(up,-drop)
   slot.quaternion.setFromRotationMatrix(basis.makeBasis(side,up,along));slot.scale.setScalar(size);slot.updateMatrix()
   eyes.setMatrixAt(i,slot.matrix);thread[i+1]!.copy(slot.position)
  })
  frame(1);thread[stops-1]!.copy(at)
  eyes.instanceMatrix.needsUpdate=true
  thread.forEach((p,i)=>{
   along.subVectors(thread[Math.min(stops-1,i+1)]!,thread[Math.max(0,i-1)]!).normalize()
   up.crossVectors(along,right).normalize();side.crossVectors(up,along)
   for(let k=0;k<lineSides;k++){
    const a=k/lineSides*Math.PI*2,j=(cap+1+i*lineSides+k)*3
    n.copy(side).multiplyScalar(Math.cos(a)).addScaledVector(up,Math.sin(a)).toArray(normal,j)
    for(let q=0;q<3;q++)position[j+q]=p.getComponent(q)+n.getComponent(q)*.0042
   }
  })
  place.needsUpdate=face.needsUpdate=true
 }
 return {mesh,eyes,bend,recolor}
}

// A rod at rest droops a little under its own weight, most of it near the tip.
export function restingRod(length:number,droop=.07){
 return Array.from({length:9},(_,i)=>{const u=i/8;return new T.Vector3(0,-droop*u**2.6,length*u)})
}
