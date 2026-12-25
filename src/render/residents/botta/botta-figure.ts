import * as T from 'three'
import {group,box,oval} from '../../toys.ts'
import {cast,cream,honey,ink} from './botta-faces.ts'

// Bake a resident independently, keeping the painted face on its own material.
const clothing=new T.MeshStandardMaterial({roughness:.79,vertexColors:true})
export function bake(set:T.Group,details:T.Group,actor?:number){
 const vertices:number[]=[],colors:number[]=[],normals:number[]=[],indices:number[]=[]
 const joints:number[]=[],weights:number[]=[]
 const normal=new T.Matrix3(),v=new T.Vector3()
 details.updateMatrixWorld(true)
 details.traverse(m=>{
  if(!(m instanceof T.Mesh))return
  const g=m.geometry as T.BufferGeometry,p=g.getAttribute('position'),n=g.getAttribute('normal')
  const base=vertices.length/3,c=(m.material as T.MeshStandardMaterial).color
  const joint=m.parent!.userData.joint??0
  normal.getNormalMatrix(m.matrixWorld)
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).toArray(vertices,vertices.length)
   v.fromBufferAttribute(n,i).applyNormalMatrix(normal).toArray(normals,normals.length)
   colors.push(c.r,c.g,c.b)
   if(actor!==undefined){joints.push(joint,0,0,0);weights.push(1,0,0,0)}
  }
  for(let i=0;i<(g.index?.count??p.count);i++)indices.push(base+(g.index?g.index.getX(i):i))
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices)
 const bones:T.Bone[]=[]
 let mesh:T.Mesh
 if(actor===undefined)mesh=new T.Mesh(geo,clothing)
 else{
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  const rig=new T.SkinnedMesh(geo,clothing)
  for(const [x,y,z] of [[0,0,0],[-.13,.442,0],[.13,.442,0],[-.356,.781,.192],[.356,.781,.192]] as const){
   const bone=new T.Bone()
   bone.position.set(x,y,z)
   rig.add(bone);bones.push(bone)
  }
  rig.bind(new T.Skeleton(bones))
  mesh=rig
 }
 mesh.castShadow=mesh.receiveShadow=true
 set.add(mesh)
 return bones
}

export function cook(set:T.Group,props:T.Group,i:number,face:T.Material,legs?:T.Group[]){
 const {w,h,skin,shirt,hair,name,tilt}=cast[i]!
 const person=group(props)
 const head=group(person,0,[1.48,1.69,1.55,1.63][i]!,0)
 head.rotation.set(-.18,0,tilt)
 const geo=new T.SphereGeometry(1,32,18),pos=geo.getAttribute('position'),uv=geo.getAttribute('uv')
 for(let j=0;j<pos.count;j++){
  const u=pos.getX(j),v=pos.getY(j),d=pos.getZ(j)
  const jaw=1+([.19,.1,.21,.11][i]!)*Math.exp(-((v+.51)**2)/.07)
  pos.setXYZ(j,u*w*jaw,v*h,d*.504)
  uv.setXY(j,(i+.5+u*.474)/4,d<0?.96:.5+v*.486)
 }
 geo.computeVertexNormals()
 person.updateMatrixWorld()
 const portrait=new T.Mesh(geo,face)
 portrait.name='botta-'+name
 portrait.applyMatrix4(head.matrixWorld)
 portrait.castShadow=true
 set.add(portrait)
 oval(head,hair,0,.081,-.148,w+.022,h,.442)
 if(i===1)oval(head,hair,.061,.412,.198,.443,.273,.285).rotation.z=.21
 if(i===0)oval(head,hair,-.142,.398,.259,.421,.227,.247).rotation.z=.34
 for(const s of [-1,1]){
  oval(head,skin,s*w,-.017,.02,.122,.14,.11)
  oval(head,0xffad88,s*(w+.032),-.018,.108,.05,.074,.022)
  const dye=i===3&&s>0?0x2986ff:hair
  oval(head,dye,s*.224,.39,-.026,.382,.267,.471).rotation.z=-s*.19
  if(i===2){
   for(let k=0;k<3;k++)oval(head,hair,s*(.074+k*.151),.342-k*.029,.367-k*.06,.127,.077,.1).rotation.z=-s*.55
  }else{
   if(i===3){
    box(head,dye,s*.24,.412,.193,.491,.338,.512).rotation.z=-s*.09
    oval(head,dye,s*.122,.276,.458,.069,.125,.057).rotation.z=s*.38
   }else oval(head,dye,s*.194,.345,.365,.285,.146,.132).rotation.z=s*(i===1?.39:-.25)
  }
  const leg=group(person,.13*s,.442,0)
  leg.userData.joint=s<0?1:2
  box(leg,ink,0,-.175,0,.21,.41,.243)
  oval(leg,ink,.006*s,-.348,.071,.129,.094,.188)
  if(legs){set.add(leg);leg.name='stroll-leg';legs.push(leg)}
  oval(person,shirt,.306*s,.773,.086,.122,.204,.152).rotation.z=s*.44
  const high=i===2&&s===-1||i===0&&s===1||i===1&&s===-1
  const hand=new T.Vector3(s*(i===3?.497:.355),i===3?1.056:high?.978:.806,i===3?.388:.421)
  const elbow=new T.Vector3(s*.356,.781,.192)
  const forearm=group(person)
  forearm.userData.joint=s<0?3:4
  const reach=hand.clone().sub(elbow)
  const mid=elbow.lerp(hand,.5)
  const arm=oval(forearm,skin,mid.x,mid.y,mid.z,.092,reach.length()/2+.059,.096)
  arm.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),reach.normalize())
  oval(forearm,skin,hand.x,hand.y,hand.z,.104,.102,.094)
  if(i===3&&s<0)for(const k of [-1,1]){
   oval(forearm,skin,hand.x+k*.064,hand.y+.115,hand.z,.039,.103,.047).rotation.z=-k*.36
  }
  if(i===3&&s>0){
   // A sealed vial and two marks on the glass for the studio experiments.
   box(forearm,0xccf6fc,.539,1.185,.448,.107,.375,.111)
   box(forearm,0x26bd86,.539,1.124,.507,.101,.196,.031)
   box(forearm,0xdf935c,.539,1.398,.448,.138,.072,.135)
   for(const h of [1.265,1.312])box(forearm,ink,.514,h,.502,.046,.016,.02)
  }
  if(i===2&&s>0){
   box(forearm,ink,.352,.866,.455,.394,.211,.117)
   box(forearm,cream,.258,.866,.523,.097,.028,.018)
   box(forearm,cream,.258,.866,.523,.028,.097,.018)
   for(const k of [-1,1])oval(forearm,k===1?0xef5533:0x6cd8dc,.447+k*.034,.873+k*.022,.524,.026)
  }
 }
 oval(person,shirt,0,.697,0,.347,.427,.242)
 if(i===0){
  const wing=group(person,.411,1.06,.484)
  wing.userData.joint=4
  wing.rotation.z=-.48
  box(wing,cream,0,.028,0,.08,.29,.09)
  oval(wing,0xb9681f,0,.212,0,.19,.238,.147)
  for(let a=0;a<10;a++)oval(wing,a%3?honey:0xcd7822,.135*Math.sin(a*2.4),.084+a*.028,.114,.052)
 }
 if(i===1){
  const slice=group(person,-.369,1.159,.515)
  slice.userData.joint=3
  slice.rotation.z=.392
  box(slice,0xaa5e31,0,0,0,.313,.319,.107)
  box(slice,cream,0,0,.046,.26,.261,.052)
  box(slice,honey,0,.031,.077,.123,.117,.021).rotation.z=.39
 }
 if(i===2){
  const spoon=group(person)
  spoon.userData.joint=3
  box(spoon,0x7b8299,-.355,1.104,.486,.046,.391,.042)
  oval(spoon,0xccccdf,-.355,1.322,.497,.096,.12,.038)
  oval(spoon,cream,-.331,1.366,.524,.047,.05,.015)
 }
 return portrait
}
