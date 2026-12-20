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
 squirrel:[0xa35133,0x463337,0xfff2da,0xffc955,0xea7034,0xb46532]
}
export function life(parent:T.Object3D,id:Region,seed:number){
 const points=habitat(id,seed),buckets=new Map<Cut,{matrix:T.Matrix4,c:number,motion:number}[]>()
 const obj=new T.Object3D(),base=new T.Object3D()
 base.scale.set(1/span,1/rise,1/span)
 const dark=0x372739,cream=0xffecd0
 for(const {x,y,z,yaw,index:i,kind} of points){
  const tint=colors[id][i]!
  base.position.set(x/span,y/rise,z/span)
  base.rotation.y=yaw
  base.updateMatrix()
  function piece(cut:Cut,c:number,u:number,v:number,w:number,a:number,b=a,d=a,angle=0,motion=0){
   obj.position.set(u,v,w);obj.scale.set(a,b,d);obj.rotation.set(0,0,angle);obj.updateMatrix()
   let parts=buckets.get(cut)
   if(!parts){parts=[];buckets.set(cut,parts)}
   parts.push({c,matrix:base.matrix.clone().multiply(obj.matrix),motion})
  }
  const eyes=(h:number,z:number,dx=.15)=>{for(const s of [-1,1])piece('eye',dark,s*dx,h,z,.061,.081,.044)}
  if(i===0){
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
  }else if(id==='deep'&&i===5){
   piece('cap',tint,0,2.2,0,.71,.51,.68,0,1)
   for(let k=-2;k<3;k++)piece('pin',0xff9fef,k*.22,1.58,0,.048,.51+.16*Math.cos(k),.045,k*.13,1)
  }else if(id==='deep'&&i===2){
   piece('shell',tint,0,3.7,0,.74,.25,1.1,0,1)
   for(const s of [-1,1])piece('wing',0x287397,s*.79,3.78,0,1.16,.13,.8,s*.18,1)
   piece('pin',0x317a89,0,3.7,-1.39,.075,.075,1.16,0,1)
  }else if(i<=2){
   const bird=/새|박쥐/.test(kind),fish=kind==='흰동가리',h=bird?1.55:fish?1.33:.43
   piece('shell',tint,0,h,0,.42,.39,.55)
   piece('head',tint,0,h+.29,.27,.438,.4,.396)
   piece('chest',cream,0,h-.05,.36,.32,.3,.23)
   eyes(h+.34,.676)
   piece('beak',bird||kind==='펭귄'?0xffa924:dark,0,h+.226,.682,.093,.066,bird?.23:.065)
   for(const s of [-1,1]){
    if(bird||fish||kind==='펭귄')piece('wing',tint,s*.49,h,0,.285,.079,.28,s*.32,.25)
    else{
     piece('ear',tint,s*.245,h+.689,.2,.134,kind.includes('토끼')?.41:.215,.14,-s*.22)
     piece('paw',tint,s*.207,.15,.135,.174,.15,.22)
    }
   }
   if(fish){piece('shell',0xffffff,0,h,-.09,.433,.399,.08);piece('wing',tint,0,h,-.595,.12,.3,.203)}
   if(/다람쥐|여우|도마뱀/.test(kind))piece('tail',tint,.39,h+.26,-.45,.27,.67,.26,-.45)
  }else if(i===3){
   piece('pin',0x368851,0,.25,0,.054,.345,.056)
   for(let k=0;k<6;k++)piece('leaf',tint,.23*Math.sin(k*1.047),.55,.23*Math.cos(k*1.047),.167,.112,.166)
   piece('spark',0xffc645,0,.65,0,.15)
  }else if(i===4){
   for(let k=-2;k<=2;k++)piece('leaf',tint,k*.22,.41,k%2*.19,.135,.72+.22*Math.cos(k),.13,-k*.42,.067)
  }else if(id==='desert'){
   piece('pin',tint,0,.88,0,.33,1.05,.33)
   for(const s of [-1,1])piece('pin',tint,s*.37,.94,0,.19,.46,.2,-s*.59)
  }else{
   piece('pin',cream,0,.32,0,.22,.38,.2)
   piece('cap',tint,0,.68,0,.58,.32,.56)
   for(let k=0;k<4;k++)piece('spark',cream,.32*Math.sin(k*1.57),.92,.32*Math.cos(k*1.57),.083,.045,.08)
  }
 }
 const time={value:0}
 const mat=new T.MeshStandardMaterial({roughness:.77})
 mat.onBeforeCompile=s=>{
  s.uniforms.lifeTime=time
  s.vertexShader='attribute float drift;\nuniform float lifeTime;\n'+s.vertexShader.replace('#include <project_vertex>',`
   float beat=lifeTime*1.55+instanceMatrix[3].x*.35;
   transformed+=inverse(mat3(instanceMatrix))*vec3(.12*sin(beat),.16*cos(beat),0.)*drift;
   #include <project_vertex>
  `)
 }
 for(const [cut,parts] of buckets){
  const geometry=carving(cut).clone()
  geometry.setAttribute('drift',new T.InstancedBufferAttribute(new Float32Array(parts.map(p=>p.motion)),1))
  const mesh=new T.InstancedMesh(geometry,mat,parts.length)
  parts.forEach((p,i)=>{mesh.setMatrixAt(i,p.matrix);mesh.setColorAt(i,new T.Color(p.c))})
  mesh.userData.owned=true
  mesh.receiveShadow=mesh.castShadow=true
  parent.add(mesh)
 }
 return (t:number)=>{time.value=t}
}
