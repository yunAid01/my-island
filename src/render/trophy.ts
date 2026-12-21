import * as T from 'three'
import {fishForms} from './fish-forms.ts'
import {group,oval,batch} from './toys.ts'
import {carve} from './carvings.ts'

type Kind=keyof typeof fishForms
const families:[RegExp,Kind][]=[
 [/장어|곰치|미꾸리/,'eel'],[/넙치|가자미/,'flat'],[/가오리/,'ray'],
 [/복어|복$/,'puffer'],[/초롱어|아귀/,'angler'],[/해마/,'horse'],
 [/메기|망둑/,'catfish'],[/가아|돛새치/,'gar'],[/구피|베타|금붕어|은하꼬리/,'guppy'],
 [/잉어|붕어|아로와나|용어/,'carp'],[/돔|피라냐|디스커스|시클리드|감펭|볼락/,'bream'],
]
const cream=0xfff2ca,gold=0xffbc43,ink=0x17213d
const rings=16
const cache=new Map<Kind,T.BufferGeometry>()
function bodyForm(kind:Kind){
 const cached=cache.get(kind)
 if(cached)return cached
 const bytes=Uint8Array.from(atob(fishForms[kind]),c=>c.charCodeAt(0))
 const data=new DataView(bytes.buffer),points:number[]=[],triangles:number[]=[]
 for(let i=0;i<bytes.length;i+=2)points.push(data.getInt16(i,true)/10000)
 const last=points.length/3-rings
 for(let k=0;k<last;k++){
  const next=k%rings===rings-1?k-rings+1:k+1
  triangles.push(k,next,k+rings,next,next+rings,k+rings)
 }
 for(let k=1;k<rings-1;k++)triangles.push(0,k+1,k,last,last+k,last+k+1)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geometry.setIndex(triangles)
 geometry.computeVertexNormals()
 cache.set(kind,geometry)
 return geometry
}

// Surface landmarks follow the same orbital ridge, lateral line and
// tail peduncle the sculptor sees in Blender.
function specimen(parent:T.Group,kind:Kind){
 const form=bodyForm(kind),skin=form.clone(),mesh=group(parent)
 const points=form.attributes.position!
 const at=(row:number,k:number)=>new T.Vector3().fromBufferAttribute(points,row*rings+k)
 const last=points.count/rings-1,origin=at(last,4).lerp(at(last,12),.5)
 const pigment=new T.Float32BufferAttribute(new Float32Array(points.count*3),3)
 skin.setAttribute('color',pigment)
 const body=new T.Mesh(skin,new T.MeshStandardMaterial({roughness:.38,vertexColors:true}))
 body.name='specimen-skin'
 for(const key of ['position','normal']){
  const attribute=skin.getAttribute(key)
  if(attribute instanceof T.BufferAttribute)attribute.setUsage(T.DynamicDrawUsage)
 }
 // The cached geometry is the neutral Blender mesh; only this specimen flexes.
 skin.boundingSphere=new T.Sphere(new T.Vector3(),1.1)
 mesh.add(body)
 const ornaments=group(mesh),tail=group(mesh)
 tail.position.copy(origin)
 tail.name='caudal-fin'
 const shoulders:T.Group[]=[],markings:{mesh:T.Object3D,index:number}[]=[]
 const horse=kind==='horse',ray=kind==='ray',flat=kind==='flat'
 const eyeSize=kind==='gar'?.027:kind==='eel'?.032:kind==='angler'?.068:.048
 for(const side of [-1,1]){
  const eye=at(horse||kind==='gar'?2:1,flat||ray?(side===1?3:5):side===1?3:13)
  const z=flat||ray?1:side
  oval(ornaments,cream,eye.x,eye.y,eye.z,eyeSize,eyeSize,.019)
  oval(ornaments,ink,eye.x-.006,eye.y,eye.z+.016*z,eyeSize*.72,eyeSize*.76,.012)
  oval(ornaments,0xffffff,eye.x-.013,eye.y+.011,eye.z+.027*z,eyeSize*.23)
  const gill=at(horse?4:2,side===1?4:12)
  if(!ray&&!flat){
   oval(ornaments,cream,gill.x,gill.y,gill.z,.012,eyeSize*1.42,.009).rotation.z=-.22
   const hinge=group(mesh,gill.x,gill.y,gill.z)
   shoulders.push(hinge)
   const span=kind==='puffer'?.092:horse?.058:.074
   carve('leaf',hinge,gold,span*.8,-.035,0,span,.038,.019).rotation.z=-.54
   oval(hinge,cream,span*.76,-.032,.014*side,span*.54,.006,.004).rotation.z=-.54
  }
  if(kind==='catfish'){
   const barb=at(0,side===1?4:12)
   oval(ornaments,ink,barb.x+.046,barb.y-.062,barb.z,.012,.108,.011).rotation.z=.66
  }
 }
 const mouth=at(0,8)
 oval(ornaments,0xc74851,mouth.x+.008,mouth.y+.015,0,.024,.015,.046)
 if(!horse&&!ray){
  const fan=kind==='guppy',length=fan?.382:.622-origin.x
  const r=kind==='eel'?.062:fan?.239:kind==='puffer'?.101:.147
  for(const s of [-1,1]){
   carve('wing',tail,s===1?gold:0xf77c54,length*.45,s*r*.38,0,length*.55,r*.658,.024).rotation.z=s*.26
   oval(tail,cream,length*.56,s*r*.47,.019,length*.31,.009,.007).rotation.z=s*.3
  }
 }
 if(kind==='angler'){
  const brow=at(2,0)
  oval(ornaments,ink,brow.x-.099,brow.y+.091,0,.018,.163,.016).rotation.z=.74
  oval(ornaments,ink,brow.x-.25,brow.y+.166,0,.098,.017,.018)
  oval(ornaments,0x79fff0,brow.x-.335,brow.y+.13,0,.069)
 }else if(kind==='puffer'||flat||ray){
  for(let k=0;k<8;k++){
   const p=at(2+k%3,k+1)
   if(kind==='puffer')carve('crest',ornaments,gold,p.x,p.y,p.z,.031,.047,.024).rotation.x=k*.39
   else markings.push({mesh:oval(mesh,cream,p.x,p.y,p.z,.019),index:(2+k%3)*rings+k+1})
  }
 }else{
  const high=at(3,0)
  carve('wing',ornaments,gold,high.x+.039,high.y+.026,0,.13,kind==='gar'?.129:.073,.027)
 }
 batch(ornaments);batch(tail)
 const shade=new T.Color(),tint=new T.Color(),foam=new T.Color(cream)
 function paint(name:string,color:number){
  const pattern=[...name].reduce((a,b)=>a+b.charCodeAt(0),0)%4
  tint.setHex(color)
  for(let i=0;i<points.count;i++){
   const high=Math.cos(i*Math.PI/8)
   const band=Math.floor(i/rings)%(2+pattern)===1&&i>=rings*2
   shade.copy(tint).multiplyScalar(high>.4?.68:1)
   shade.lerp(foam,high<-.59?.8:band?.43:.05)
   pigment.setXYZ(i,shade.r,shade.g,shade.b)
  }
  pigment.needsUpdate=true
 }
 const pos=skin.attributes.position!
 const eel=kind==='eel',stiff=kind==='puffer'||kind==='angler'
 const rate=horse?5.1:ray?6.4:eel?10.8:kind==='guppy'?16.8:stiff?15.3:12
 const amp=eel?.118:ray?.052:horse?.028:stiff?.017:.049
 const pivot=horse?6:eel?2:3
 const span=last-pivot
 function swim(t:number){
  // Catch impulse travels down the spine, with lighter fins lagging the trunk.
  const energy=.36+.64*Math.exp(-.88*t)
  const beat=rate*t+.56*Math.sin(3.8*t)
  let tipZ=0,sweep=0
  for(let row=0;row<=last;row++){
   const u=Math.max(0,row-pivot)/span
   const dz=amp*energy*u*(eel?1:u)*Math.sin(beat-u*(eel?6.3:3.5))
   if(row===last)sweep=Math.atan2(tipZ-dz,Math.max(.038,origin.x-points.getX((row-1)*rings)))
   tipZ=dz
   const flap=ray||flat?(ray?.126:.048)*energy*Math.sin(beat-row*.49):0
   for(let k=0;k<rings;k++){
    const i=row*rings+k
    // Rays propel themselves with their broad disc. Keep the head fixed so
    // the line, eyes and mouth follow the same point throughout the catch.
    const wing=flap&&row>1?flap*Math.min(1,(points.getY(i)/.48)**2):0
    pos.setZ(i,points.getZ(i)+dz+wing)
   }
  }
  for(const mark of markings)mark.mesh.position.z=pos.getZ(mark.index)
  tail.position.z=origin.z+tipZ
  tail.rotation.set(0,sweep*.54+.39*energy*Math.sin(beat-4.4),.087*energy*Math.cos(beat-4.4))
  shoulders.forEach((fin,i)=>{
   const side=i===0?-1:1
   const cycle=beat*(stiff?1.55:.71)+side*.29
   fin.rotation.set(.16*Math.cos(cycle),-side*(.49+.31*Math.sin(cycle)),.14*Math.cos(cycle-.45))
  })
  pos.needsUpdate=true
  skin.computeVertexNormals()
  mesh.rotation.z=.055*energy*Math.sin(beat*.55)
 }
 return {mesh,paint,swim,mouth}
}

export function trophy(parent:T.Group){
 const collection=new Map<Kind,ReturnType<typeof specimen>>()
 let active:ReturnType<typeof specimen>|undefined,previous='',dye=-1
 return (name:string,color:number,t:number)=>{
  if(!active||previous!==name||color!==dye){
   if(active)active.mesh.visible=false
   const kind=families.find(([pattern])=>pattern.test(name))?.[1]??'trout'
   active=collection.get(kind)??specimen(parent,kind)
   collection.set(kind,active)
   active.mesh.visible=true
   active.paint(name,color);previous=name;dye=color
  }
  active.swim(t)
  return active.mouth.clone().applyQuaternion(active.mesh.quaternion)
 }
}
