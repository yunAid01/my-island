import * as T from 'three'
import {bedUnder,bridgeHalf,bridgeTop,drift,iceBridge} from '../../world/expedition/ice-bridge.ts'
import {rise,span} from '../../world/harbor.ts'

type P=[number,number,number]
const snow=0xf6fbff,shade=0xd8ebf7,pale=0xbfe3f4,ice=0x8fcdea,deep=0x5fa9d6
/** One mesh: a snowy arch of blue ice, its low walls of cut blocks and the icicles under them. */
export function iceBridgeModel(parent:T.Object3D,seed:number){
 const b=iceBridge(seed),xyz:number[]=[],rgb:number[]=[],tint=new T.Color(),noise=(i:number)=>{const n=Math.sin(i*127.1+seed*3.7)*43758.5;return n-Math.floor(n)}
 const tri=(c:number,...points:P[])=>{for(const p of points){xyz.push(...p);tint.setHex(c);rgb.push(tint.r,tint.g,tint.b)}}
 const quad=(c:number,p:P,q:P,r:P,s:P)=>{tri(c,p,q,r);tri(c,p,r,s)}
 // Faces of a closed piece must look outwards, or its shadow falls on itself.
 const outward=(start:number)=>{
  let volume=0;const v=(i:number)=>new T.Vector3(xyz[i]!-b.west,xyz[i+1]!,xyz[i+2]!-b.z)
  for(let i=start;i<xyz.length;i+=9)volume+=v(i).dot(v(i+3).cross(v(i+6)))
  if(volume<0)for(let i=start;i<xyz.length;i+=9)for(let k=0;k<3;k++){const old=xyz[i+3+k]!;xyz[i+3+k]=xyz[i+6+k]!;xyz[i+6+k]=old}
 }
 const from=b.west-drift,to=b.east+drift,n=56,at=(i:number)=>from+(to-from)*i/n
 // Thick where it leans on the banks, slim over the middle of the water.
 const under=(x:number)=>{
  const u=T.MathUtils.clamp((x-b.west)/(b.east-b.west),0,1),bed=Math.min(...[-1,0,1].map(k=>bedUnder(seed,x,b.z+k*bridgeHalf)))
  return Math.max(bridgeTop(b,x)-.75-5.2*Math.abs(2*u-1)**3.2,bed-.6)
 }
 const ring=(x:number,i:number):P[]=>{
  const y=bridgeTop(b,x),low=Math.min(under(x),y-.7),w=bridgeHalf+.42,bump=.1*noise(i)
  return [[x,y-.06,b.z-w],[x,y,b.z-bridgeHalf*.86],[x,y+.03,b.z],[x,y,b.z+bridgeHalf*.86],[x,y-.06,b.z+w],
   [x,y-.42,b.z+w+.06+bump],[x,(y+low)/2-.1,b.z+w-.16-bump],[x,low,b.z+w*.62],[x,low,b.z-w*.62],[x,(y+low)/2-.1,b.z-w+.16+bump],[x,y-.42,b.z-w-.06-bump]]
 }
 const colours=[shade,snow,snow,shade,snow,pale,ice,deep,ice,pale,snow]
 for(let i=0;i<n;i++){
  const p=ring(at(i),i),q=ring(at(i+1),i+1)
  for(let k=0;k<p.length;k++){const m=(k+1)%p.length;quad(colours[k]!,p[k]!,p[m]!,q[m]!,q[k]!)}
 }
 outward(0)
 const block=(x:number,z:number,y:number,w:number,h:number,d:number,turn:number)=>{
  const start=xyz.length
  const c=Math.cos(turn),s=Math.sin(turn),corner=(a:number,v:number,e:number,k=1):P=>[x+(a*w*c-e*d*s)*k,y+v,z+(a*w*s+e*d*c)*k]
  const lo=[corner(-.5,-.25,-.5),corner(.5,-.25,-.5),corner(.5,-.25,.5),corner(-.5,-.25,.5)],hi=[corner(-.5,h,-.5,.9),corner(.5,h,-.5,.9),corner(.5,h,.5,.9),corner(-.5,h,.5,.9)]
  const cap=[corner(-.5,h+.09,-.5,.72),corner(.5,h+.09,-.5,.72),corner(.5,h+.09,.5,.72),corner(-.5,h+.09,.5,.72)]
  for(let k=0;k<4;k++){const m=(k+1)%4;quad(k%2?ice:pale,lo[k]!,hi[k]!,hi[m]!,lo[m]!);quad(snow,hi[k]!,cap[k]!,cap[m]!,hi[m]!)}
  quad(snow,cap[0]!,cap[3]!,cap[2]!,cap[1]!);quad(ice,lo[0]!,lo[1]!,lo[2]!,lo[3]!);outward(start)
 }
 const icicle=(x:number,y:number,z:number,r:number,l:number)=>{
  const start=xyz.length,edge=(k:number):P=>[x+r*Math.cos(k*1.2566),y,z+r*Math.sin(k*1.2566)]
  for(let k=0;k<5;k++){tri(k%2?pale:ice,edge(k),edge(k+1),[x,y-l,z]);tri(ice,edge(k+1),edge(k),[x,y,z])}
  outward(start)
 }
 for(const side of [-1,1]){
  const z=b.z+side*(bridgeHalf+.2),count=Math.round((b.east-b.west)/1.5)
  for(let i=0;i<=count;i++){
   const x=b.west+(b.east-b.west)*i/count,k=i*2+side,end=i===0||i===count,y=bridgeTop(b,x)
   if(end){block(x,z,y,.62,1.25,.6,.1);block(x,z,y+1.3,.34,.42,.34,.7)}
   else block(x,z,y,1.16+.2*noise(k),.4+.16*noise(k+9),.44,.1*(noise(k+3)-.5))
   if(!end&&i%2===0&&y-bedUnder(seed,x,z)>2)for(let j=0;j<3;j++)icicle(x+(j-1)*.36,y-.36,b.z+side*(bridgeHalf+.46),.075+.04*noise(k+j),.5+.75*noise(k*3+j))
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.42,flatShading:true,emissive:0x2c5f86,emissiveIntensity:.16}))
 mesh.name='ice-bridge';mesh.userData.owned=true;mesh.castShadow=mesh.receiveShadow=true;mesh.scale.set(1/span,1/rise,1/span);parent.add(mesh)
 return mesh
}
