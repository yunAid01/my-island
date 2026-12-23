import * as T from 'three'
import {bugAt,bugAway,insects} from '../world/insects.ts'
import type {Settlement} from '../world/settlement.ts'
import {exhibit} from '../world/waters.ts'

// Three rigid sections per specimen. Each section shares a single coloured
// geometry with the matching net trophy and the museum's live exhibit.
const thorax=new T.SphereGeometry(1,10,7)
const pin=new T.CylinderGeometry(1,1,1,5)
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,side:T.DoubleSide})
const ink=0x35243f,pearl=0xfff1bf
function pieces(){
 const xyz:number[]=[],colors:number[]=[],p=new T.Vector3(),tint=new T.Color()
 const put=(c:number,x:number,y:number,z:number)=>{
  xyz.push(x,y,z)
  tint.setHex(c);colors.push(tint.r,tint.g,tint.b)
 }
 function append(geo:T.BufferGeometry,m:T.Matrix4,c:number){
  const position=geo.getAttribute('position'),index=geo.index!
  for(let i=0;i<index.count;i++){
   p.fromBufferAttribute(position,index.getX(i)).applyMatrix4(m)
   put(c,p.x,p.y,p.z)
  }
 }
 function bead(c:number,x:number,y:number,z:number,w:number,h=w,d=w){
  append(thorax,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),c)
 }
 type Point=[number,number,number]
 function joint(a:Point,b:Point,r=.008,c=ink){
  const v=new T.Vector3(...a),end=new T.Vector3(...b),length=v.distanceTo(end)
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),end.clone().sub(v).normalize())
  append(pin,new T.Matrix4().compose(v.lerp(end,.5),q,new T.Vector3(r,length,r)),c)
 }
 function fan(c:number,x:number,z:number,points:[number,number][],lift=0){
  points.forEach(([u,v],i)=>{
   const [a,b]=points[(i+1)%points.length]!
   put(c,x,.02+lift,z);put(c,u,lift,v);put(c,a,lift,b)
  })
 }
 function finish(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  return geo
 }
 return {bead,joint,fan,finish}
}
function sculpt(i:number){
 const body=pieces(),wing=pieces(),hue=insects[i]!.color
 const butterfly=i===0||i===4,dragon=i===2,bee=i===1,red=i===3
 const width=red?.108:bee?.09:.056
 body.bead(ink,0,0,.028,width,width,.112)
 body.bead(ink,0,.014,.148,dragon?.102:.071,.064,.061)
 const n=dragon?10:5
 for(let k=0;k<n;k++){
  const w=(dragon?.026:bee?.104:red?.11:.055)*(1-.48*(k/n)**2)
  body.bead(i===5&&k>=2?0xecff70:bee||dragon?k%2?ink:hue:ink,0,0,-.052-k*(dragon?.049:.04),w,w,dragon?.038:.047)
 }
 if(red){
  body.bead(hue,0,.066,-.02,.144,.114,.188)
  body.joint([0,.178,-.02],[0,.124,.142],.008)
 }
 for(const s of [-1,1]){
  body.bead(dragon?0x48daf1:pearl,s*(dragon?.077:.044),.039,.183,dragon?.054:.024)
  body.bead(ink,s*(dragon?.082:.045),.042,.203,.015)
  const tip:[number,number,number]=[s*(butterfly?.118:.073),butterfly?.174:.086,butterfly?.289:.235]
  body.joint([s*.026,.046,.163],tip,.006)
  body.bead(ink,...tip,.012)
  for(let leg=-1;leg<=1;leg++){
   const knee:[number,number,number]=[s*(width+.039),-.046,.02+leg*.098]
   body.joint([s*width*.59,-.023,.01+leg*.057],knee)
   body.joint(knee,[knee[0]+s*.026,-.116,knee[2]-.045])
   if(red)body.bead(ink,s*(leg?.068:.095),leg?.145:.152,leg*.077-.02,.025,.014,.025)
  }
 }
 if(butterfly){
  wing.fan(ink,.225,.104,[[0,.037],[.16,.251],[.36,.32],[.471,.285],[.421,.09],[.357,-.044],[.145,-.09]])
  wing.fan(hue,.205,.116,[[.042,.034],[.171,.217],[.368,.278],[.421,.262],[.359,.032],[.269,-.019],[.115,-.027]],.006)
  wing.fan(ink,.169,-.104,[[.01,.025],[.297,.012],[.355,-.144],[.283,-.241],[.257,i===4?-.4:-.27],[.194,-.237],[.096,-.226]])
  wing.fan(hue,.168,-.092,[[.052,.004],[.275,.003],[.32,-.136],[.233,-.198],[.148,-.196],[.09,-.152]],.008)
  for(let j=0;j<3;j++){
   wing.joint([.047,.015,.027],[.28+.043*j,.018,.279-.1*j],.006)
   wing.bead(pearl,.4-.017*j,.011,.19-.071*j,.016,.009,.023)
  }
  wing.bead(ink,.247,.021,-.12,.048,.009,.05)
  wing.bead(pearl,.247,.035,-.12,.025,.006,.026)
 }else{
  const span=dragon?.56:red?.26:.33
  for(const side of dragon||bee?[-1,1]:[1]){
   const dz=side*(dragon?.114:.086)-(dragon?0:.164)
   wing.fan(i===5?0x8aa6aa:0xbfeff4,span*.48,dz*.56,[[0,0],[span*.52,dz-.065],[span*.92,dz-.045],[span,dz],[span*.96,dz+.034],[span*.64,dz+.059],[.02,.055]])
   wing.joint([0,.01,.035],[span,.004,dz],.006,dragon?0x255679:0x766479)
   wing.joint([span*.4,.023,dz*.43],[span*.77,.011,dz+.047],.004,0x599898)
  }
 }
 return {body:body.finish(),wing:wing.finish()}
}
const cache=new Map<number,ReturnType<typeof sculpt>>()
export function bugModel(i:number){
 let model=cache.get(i)
 if(!model){model=sculpt(i);cache.set(i,model)}
 const root=new T.Group()
 const body=new T.Mesh(model.body,paint)
 const right=new T.Mesh(model.wing,paint),left=new T.Mesh(model.wing,paint)
 left.scale.x=-1
 left.position.y=right.position.y=.041
 right.name='forewing'
 root.add(body,left,right)
 function flap(t:number){
  const slow=i===0||i===4
  const a=(slow?.49:.11)+(slow?.61:.36)*Math.sin(t*(slow?8:26)+i)
  right.rotation.z=a;left.rotation.z=-a
 }
 return {root,flap}
}
export function bugGarden(scene:T.Scene){
 const models=insects.map((_,i)=>{
  const wild=bugModel(i),display=bugModel(i)
  wild.root.name='meadow-bug-'+i
  display.root.name='museum-bug-'+i
  scene.add(wild.root,display.root)
  return {wild,display}
 })
 return (s:Settlement,t:number,now:number)=>{
  models.forEach(({wild,display},i)=>{
   wild.root.visible=!bugAway(s,i,now)
   if(wild.root.visible){
    const p=bugAt(i,t)
    wild.root.position.set(p.x,p.y,p.z)
    wild.root.rotation.set(.19*Math.sin(t+i),p.yaw,0)
    wild.flap(t)
   }
   display.root.visible=!!s.insects?.donated.includes(i)
   if(display.root.visible){
    const u=.71*t+i*2.36
    const height=s.aquarium===2?8.59:s.aquarium?6.76:4.55
    display.root.position.set(exhibit.x+(i-2.5)*.94+.24*Math.cos(u),height+.43*Math.sin(1.8*u),exhibit.z+1.45+.65*Math.cos(u))
    display.root.rotation.y=Math.sin(u)
    display.flap(t)
   }
  })
 }
}
