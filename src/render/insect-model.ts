import * as T from 'three'
import {bugAt,bugAway,bugAnchor,bugAvailable,bugKind,bugSpec,insects} from '../world/insects.ts'
import type {BugContext} from '../world/insect-species.ts'
import type {Settlement} from '../world/settlement.ts'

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
function sculptExtra(i:number){
 const spec=bugSpec(i)!,kind=spec.kind,v=spec.variant,hue=spec.color,body=pieces(),wing=pieces()
 const lepid=kind==='butterfly'||kind==='moth',long=kind==='dragonfly',hard=kind==='beetle',cicada=kind==='cicada',jump=kind==='grasshopper'
 const w=hard?.105:cicada?.09:jump?.063:long?.043:kind==='moth'?.072:.052
 const length=long?.49:jump?.31:hard?.23:.25
 body.bead(ink,0,.014,.065,w,w*.81,.105)
 body.bead(hard?hue:ink,0,.022,.17,w*.83,.07,.066)
 for(let j=0;j<(long?8:5);j++){
  const n=long?8:5,t=j/n,r=w*(long?.54:hard?1.08:.76)*(1-.5*t*t)
  const tint=kind==='firefly'&&j>=2?hue:long||cicada?j%2?ink:hue:hard?ink:j%2?ink:0x665168
  body.bead(tint,0,0,-.04-length*t,r,r*.78,length/n*.67)
 }
 if(kind==='moth')body.bead(0xc9b4b4,0,.025,.065,w*1.18,.075,.12)
 for(const side of [-1,1]){
  const eye=long?0x224252:ink,e=long?.045:.031
  body.bead(long?0x75c9cc:0xe9d9bc,side*w*.76,.049,.194,e,.039,e)
  body.bead(eye,side*w*.89,.055,.216,e*.5,.022,.02)
  const a=[side*w*.4,.051,.19] as [number,number,number]
  const tip:[number,number,number]=[side*(lepid?.13:jump?.16:.09),lepid?.155:.087,lepid?.31:.27]
  body.joint(a,tip,.006)
  if(lepid)body.bead(hue,...tip,.012)
  if(kind==='moth')for(let j=1;j<5;j++){const t=j/5,start:[number,number,number]=[a[0]+(tip[0]-a[0])*t,a[1]+(tip[1]-a[1])*t,a[2]+(tip[2]-a[2])*t];body.joint(start,[start[0]+side*.036*(1-t),start[1]-.014,start[2]-.019],.004)}
  for(let j=-1;j<=1;j++){
   const z=.035+j*.087,root:[number,number,number]=[side*w*.62,-.016,z],knee:[number,number,number]=[side*(w+(jump&&j===-1?.135:.05)),jump&&j===-1?.025:-.057,z-(jump&&j===-1?.1:.02)]
   body.joint(root,knee,jump&&j===-1?.023:.009,hue)
   body.joint(knee,[knee[0]+side*(jump&&j===-1?.1:.036),-.125,knee[2]+(jump&&j===-1?.11:-.03)],.007)
  }
 }
 if(hard){
  if(v===1)for(const side of [-1,1]){
   const a:[number,number,number]=[side*.047,.045,.22],b:[number,number,number]=[side*.105,.055,.31],c:[number,number,number]=[side*.06,.04,.395]
   body.joint(a,b,.024,hue);body.joint(b,c,.018,hue);body.joint(b,[side*.035,.047,.32],.012,hue)
  }else if(v!==3&&v!==4){
   body.joint([0,.062,.185],[0,.13,.31],.036,hue)
   body.joint([0,.13,.31],[.045,.145,.38],.018,hue);body.joint([0,.13,.31],[-.045,.145,.38],.018,hue)
  }
  wing.bead(hue,.073,.031,-.115,.078,.073,.224)
  wing.joint([.02,.06,.078],[.021,.074,-.23],.006,0x503d4c)
  for(let j=0;j<3;j++)wing.joint([.068+j*.019,.095,-.025],[.068+j*.014,.067,-.24],.004,0xd0ad83)
  wing.fan(0xc6dfea,.16,-.035,[[.015,.045],[.23,.03],[.32,-.07],[.2,-.24],[.05,-.24]])
 }else if(lepid){
  const wide=kind==='moth'?.53:.46,tail=(v===2||kind==='moth'&&v===3)?-.46:-.27
  const border=kind==='moth'?0x554b63:ink,inner=kind==='moth'?0xddd1ef:0xfff1c6
  wing.fan(border,.21,.11,[[0,.03],[.12,.26],[wide*.78,.33+v*.008],[wide,.285],[wide*.94,.08],[.31,-.045],[.13,-.07]])
  wing.fan(hue,.2,.11,[[.045,.04],[.15,.235],[wide*.77,.294+v*.008],[wide*.94,.262],[wide*.88,.096],[.29,-.02],[.125,-.03]],.007)
  wing.fan(border,.17,-.10,[[.02,.02],[.3,.015],[.35,-.14],[.285,-.23],[.251,tail],[.18,-.23],[.08,-.2]])
  wing.fan(hue,.168,-.095,[[.052,0],[.27,0],[.31,-.13],[.25,-.205],[.168,-.18],[.084,-.15]],.009)
  for(let j=0;j<3;j++){
   wing.joint([.05,.015,.03],[wide*.74+j*.026,.019,.27-j*.087],.004,border)
   wing.bead(inner,wide*.82-j*.023,.017,.197-j*.057,.022,.008,.023)
  }
  wing.bead(border,.22,.023,-.123,.052,.009,.041);wing.bead(inner,.22,.035,-.123,.032,.006,.025)
  if(kind==='moth')wing.bead(hue,.22,.044,-.123,.014,.004,.011)
 }else{
  const span=long?.57:cicada?.41:jump?.30:.34,rows=long?[-.123,.118]:cicada?[-.12,.025]:[0]
  for(const dz of rows){
   wing.fan(v===2?0xbdedf5:cicada?0xc9d7b2:0xc3eef1,span*.48,dz*.58,[[.006,.028],[span*.58,dz-.073],[span*.94,dz-.045],[span,dz],[span*.95,dz+.044],[span*.64,dz+.063],[.02,.058]])
   wing.joint([0,.014,.035],[span,.005,dz],.006,hue)
   for(let k=1;k<=3;k++)wing.joint([span*k*.23,.012,dz*k*.18],[span*(k*.11+.58),.01,dz+.034],.003,0x6d9090)
  }
 }
 return {body:body.finish(),wing:wing.finish()}
}
const cache=new Map<number,ReturnType<typeof sculpt>>()
export function bugModel(i:number){
 let model=cache.get(i)
 if(!model){model=bugSpec(i)?sculptExtra(i):sculpt(i);cache.set(i,model)}
 const root=new T.Group()
 const body=new T.Mesh(model.body,paint)
 const right=new T.Mesh(model.wing,paint),left=new T.Mesh(model.wing,paint)
 left.scale.x=-1
 left.position.y=right.position.y=.041
 right.name='forewing'
 root.add(body,left,right)
 function flap(t:number){
  const kind=bugKind(i),slow=kind==='butterfly'||kind==='moth'
  const hard=kind==='beetle'||kind==='grasshopper'
  const a=hard?.045+.035*Math.sin(t*2.6+i):(slow?.49:.11)+(slow?.61:.36)*Math.sin(t*(slow?8:kind==='dragonfly'?33:26)+i)
  right.rotation.z=a;left.rotation.z=-a
 }
 return {root,flap}
}
export function bugGarden(scene:T.Object3D){
 // Models are materialized only when that island/time actually needs them.
 // Existing cache still shares body and wing geometry with net and museum.
 const models=new Map<number,ReturnType<typeof bugModel>>()
 return (s:Settlement,t:number,now:number,ctx?:BugContext)=>{
  for(let i=0;i<insects.length;i++){
   const visible=!bugAway(s,i,now)&&(ctx?bugAvailable(i,ctx)&&!!bugAnchor(i,ctx):!bugSpec(i))
   let bug=models.get(i)
   if(!visible){if(bug)bug.root.visible=false;continue}
   if(!bug){bug=bugModel(i);bug.root.name='meadow-bug-'+i;scene.add(bug.root);models.set(i,bug)}
   bug.root.visible=true
   const p=bugAt(i,t,ctx)
   bug.root.position.set(p.x,p.y,p.z)
   bug.root.rotation.set(.19*Math.sin(t+i),p.yaw,0)
   bug.flap(t)
  }
 }
}