import {tintGeometry} from './finishes.ts'
import {wildlife} from './wildlife.ts'
import {approach,type Visitor} from './wildlife-reaction.ts'
import {anatomy,isAnatomy,type Anatomy} from './anatomy.ts'
import {carving,type Cut} from './carvings.ts'
import * as T from 'three'
import {habitat} from '../world/biome.ts'
import {span,rise} from '../world/harbor.ts'
import type {Region} from '../world/terrain.ts'

const colors={
 home:[0x34947c,0xffecdb,0xad743d,0xffffed,0x4ab745,0xe1493c],
 sky:[0xe3a53c,0xffffff,0x3892ee,0xffc925,0x74dcc5,0xffede8],
 lava:[0xaf4335,0xff692b,0x87293a,0xff5020,0x985e88,0xf14b24],
 ice:[0x4978b8,0xfafcff,0x223452,0xffffff,0x61c5bc,0x74caff],
 amazon:[0x258969,0x7bc731,0x173443,0xff473c,0x249455,0xffc62a],
 deep:[0x296291,0xff712d,0x368eca,0xff699d,0x27bf98,0xa781ff],
 desert:[0xb15f38,0xf6bf73,0xaf802a,0xed5482,0x81b558,0x40975d],
 moon:[0x596098,0xe3eeff,0xb59afa,0xedb5ff,0x897ff1,0xffdd83],
 squirrel:[0xa35133,0x463337,0xfff2da,0xffc955,0xea7034,0xb46532]
}
export function life(parent:T.Object3D,id:Region,seed:number){
 const points=habitat(id,seed),buckets=new Map<Cut|Anatomy,{matrix:T.Matrix4,c:number,joint?:T.Object3D}[]>()
 const animate:((t:number,p?:Visitor)=>void)[]=[]
 const obj=new T.Object3D(),base=new T.Object3D()
 base.scale.set(1/span,1/rise,1/span)
 const dark=0x372739,cream=0xffecd0
 for(const {x,y,z,yaw,index:i,kind} of points){
  const tint=colors[id][i]!
  base.position.set(x/span,y/rise,z/span)
  base.rotation.y=yaw
  base.updateMatrix()
  function anchor(){
   const rig=new T.Object3D()
   rig.matrixAutoUpdate=false
   rig.matrix.copy(base.matrix)
   return rig
  }
  function piece(cut:Cut|Anatomy,c:number,u:number,v:number,w:number,a:number,b=a,d=a,angle=0,joint?:T.Object3D){
   obj.position.set(u,v,w);obj.scale.set(a,b,d);obj.rotation.set(0,0,angle);obj.updateMatrix()
   let parts=buckets.get(cut)
   if(!parts){parts=[];buckets.set(cut,parts)}
   parts.push({c,matrix:joint?obj.matrix.clone():base.matrix.clone().multiply(obj.matrix),joint})
  }
  const eyes=(h:number,z:number,dx=.15)=>{for(const s of [-1,1])piece('eye',dark,s*dx,h,z,.061,.081,.044)}
  if(i===0&&id==='home'){
   // Fruit ornaments occupy the decorative postman's old points, preserving the seed.
   piece('head',0xf56dac,0,.48,0,.51,.5,.47)
   piece('pin',0x80472c,.025,.99,0,.045,.18,.043,-.23)
   piece('leaf',0x47af5e,.23,1.08,0,.25,.108,.069,.25)
   piece('streak',0xffbfd8,.28,.69,.35,.069,.103,.022,-.44)
   for(const s of [-1,1]){
    piece('eye',dark,s*.19,.51,.435,.074,.043,.025,s*.28)
    piece('streak',dark,s*.18,.65,.412,.109,.021,.018,s*.33)
    piece('streak',0xffb9bf,s*.29,.397,.37,.068,.035,.021)
    piece('streak',dark,s*.036,.38,.461,.05,.013,.012,s*.23)
   }
  }else if(i===0){
   piece('coat',tint,0,.56,0,.49,.63,.45)
   piece('head',cream,0,1.27,0,.68,.63,.63)
   for(const s of [-1,1]){
    piece('paw',dark,s*.25,.15,.09,.2,.15,.24)
    piece('paw',tint,s*.5,.66,0,.16,.34,.18,s*.45)
    piece('streak',0xff8880,s*.38,1.17,.627,.116,.075,.04)
   }
   eyes(1.34,.631,.219)
   piece('beak',0xbd684c,0,1.18,.628,.09,.06,.04)
   piece('streak',tint,0,1.81,0,.8,.13,.75)
   piece('cap',tint,0,1.99,0,.52,.33,.52)
   piece('spark',0xffcc4b,0,1.93,.5,.126)
   if(id==='deep')piece('spark',0x7bfafa,0,2.33,0,.14)
  }else if(i<=2||id==='deep'&&i===5){
   const rig=anchor(),sense=approach(x,z,yaw,4.5)
   const pose=wildlife(rig,kind,tint,(joint,cut,c,x,y,z,w,h,d,roll)=>piece(cut,c,x,y,z,w,h,d,roll,joint))
   const offset=(x*.671+z*.239+273)%17
   animate.push((t,p)=>{pose(t+offset,sense(p));rig.updateMatrixWorld(true)})
  }else if(i===3||i===4){
   // Hinge the entire plant below the flower so the petals stay attached.
   const rig=anchor(),stem=new T.Object3D(),sense=approach(x,z,yaw,1.72)
   rig.add(stem)
   const phase=x*.22+z*.13,amplitude=i===3?.049:.084
   animate.push((t,p)=>{
    const {side,front}=sense(p)
    const wind=amplitude*(Math.sin(t*1.55+phase)+.32*Math.sin(t*3.36+phase*2))
    stem.rotation.set(-.36*front,0,wind+.36*side)
    rig.updateMatrixWorld(true)
   })
   if(i===3){
    piece('pin',0x368851,0,.25,0,.054,.345,.056,0,stem)
    for(let k=0;k<6;k++)piece('leaf',tint,.23*Math.sin(k*1.047),.55,.23*Math.cos(k*1.047),.167,.112,.166,0,stem)
    piece('spark',0xffc645,0,.65,0,.15,.15,.15,0,stem)
   }else for(let k=-2;k<=2;k++)piece('leaf',tint,k*.22,.41,k%2*.19,.135,.72+.22*Math.cos(k),.13,-k*.42,stem)
  }else if(id==='desert'){
   piece('pin',tint,0,.88,0,.33,1.05,.33)
   for(const s of [-1,1])piece('pin',tint,s*.37,.94,0,.19,.46,.2,-s*.59)
  }else{
   piece('pin',cream,0,.32,0,.22,.38,.2)
   piece('cap',tint,0,.68,0,.58,.32,.56)
   for(let k=0;k<4;k++)piece('spark',cream,.32*Math.sin(k*1.57),.92,.32*Math.cos(k*1.57),.083,.045,.08)
  }
 }
 const mat=new T.MeshStandardMaterial({roughness:.77,vertexColors:true})
 const ink=new T.MeshStandardMaterial({roughness:.77})
 const result=new T.Matrix4()
 for(const [cut,parts] of buckets){
  const geometry=(isAnatomy(cut)?anatomy(cut):carving(cut)).clone()
  const detail=cut==='eye'||cut==='streak'||cut==='spark'||cut==='beak'
  if(!detail)tintGeometry(geometry,cut==='wing'||cut==='leaf'?'feather':id==='deep'?'glaze':'fur')
  const mesh=new T.InstancedMesh(geometry,detail?ink:mat,parts.length)
  const moving:number[]=[]
  parts.forEach((p,i)=>{
   if(p.joint)moving.push(i)
   else mesh.setMatrixAt(i,p.matrix)
   mesh.setColorAt(i,new T.Color(p.c))
  })
  if(moving.length){
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   animate.push(()=>{
    for(const i of moving){
     const p=parts[i]!
     mesh.setMatrixAt(i,result.multiplyMatrices(p.joint!.matrixWorld,p.matrix))
    }
    mesh.instanceMatrix.needsUpdate=true
   })
  }
  mesh.userData.owned=true
  mesh.receiveShadow=mesh.castShadow=true
  parent.add(mesh)
 }
 // Evaluate from the supplied clock, including on return from a hidden island.
 const pose=(t:number,p?:Visitor)=>{for(const update of animate)update(t,p)}
 pose(0)
 return (t:number,p?:Visitor)=>{if(parent.visible)pose(t,p)}
}
