import {islandNow} from '../../island-time.ts'
import {textured} from '../parts/material-grain.ts'
import {ground} from '../../world/travel/journey.ts'
import {habitatPlacement,habitatAnchor} from '../../world/plaza/placement.ts'
import {forgeSite,forgeReserved} from '../../world/forge/forge-site.ts'
import {islandPaths} from '../../world/land/island-paths.ts'
import {lavaFlow} from '../../world/land/lava-flow.ts'
import {skylineSite,skylineReserved} from '../../world/sky/skyline.ts'
import {homeFind,homeReserved,remaining,regrow} from '../../world/nature/forage.ts'
import type {Forage} from '../../world/nature/forage-save.js'
import {sceneryBatch} from '../draw/scenery-pass.ts'
import {atelierGeometry} from '../atelier/atelier.ts'
import {meadow} from '../land/meadow-data.ts'
import {tintGeometry} from '../parts/finishes.ts'
import {wildlife,wildlifeGeometry,type WildlifePart} from '../wildlife/wildlife.ts'
import {approach,type Visitor} from '../wildlife/wildlife-reaction.ts'
import {wildlifeMotion} from '../wildlife/wildlife-motion.ts'
import * as T from 'three'
import {habitat,visibleWildlife} from '../../world/land/biome.ts'
import {retreatSites,retreatReserved} from '../../world/travel/retreat-sites.ts'
import {span,rise} from '../../world/harbor/harbor.ts'
import type {Region} from '../../world/land/terrain.ts'
type Flora=keyof typeof meadow
const isFlora=(value:string):value is Flora=>Object.hasOwn(meadow,value)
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
export function life(parent:T.Object3D,id:Region,seed:number,readForage?:()=>Forage|undefined){
 const points=habitat(id,seed),buckets=new Map<WildlifePart|Flora,{matrix:T.Matrix4,c:number,joint?:T.Object3D}[]>()
 const forge=id==='home'?null:forgeSite(id,seed)
 const roads=id==='home'?null:islandPaths(id,seed)
 const monument=id==='home'?null:skylineSite(id,seed)
 const retreat=id==='home'?null:retreatSites(id,seed)
 const animate:((t:number,p?:Visitor)=>void)[]=[]
 const obj=new T.Object3D(),base=new T.Object3D()
 base.scale.set(1/span,1/rise,1/span)
 const seen=[0,0,0,0,0,0]
 let wildlifeCount=0;const moveAnimal=wildlifeMotion(id,seed)
 const dark=0x372739,cream=0xffecd0
 let pouch:Forage|undefined,now=0
 for(const [slot,{x:originalX,y:originalY,z:originalZ,yaw,index:i,kind}] of points.entries()){
  const {x,z}=habitatAnchor(id,seed,slot,originalX,originalZ)
  const y=x===originalX&&z===originalZ?originalY:ground(id,seed,x,z)??originalY
  const animal=i===1||i===2||id==='deep'&&i===5
  const ordinal=seen[i]!++
  if(animal&&!visibleWildlife(ordinal))continue
  if(id==='home'&&(homeReserved(x,z)||(i===3||i===5)&&!homeFind(slot)))continue
  if(!animal&&!habitatPlacement(id,seed,x,z))continue
  if(monument&&skylineReserved(monument,x,z,.3))continue
  if(forge&&forgeReserved(forge,x,z)||!animal&&roads?.near(x,z,1.96)||id==='lava'&&!animal&&lavaFlow(seed,x,z,roads!.lots)>-.16)continue
  if(animal)wildlifeCount++
  if(retreat&&i>=3&&!(id==='deep'&&i===5)&&retreatReserved(retreat,x,z))continue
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
  function pickup(root:T.Object3D){
   const left=remaining(pouch,slot,now)
   const age=left?Math.min(1,(regrow-left)/420):0
   root.position.y=age*(1.8-.75*age)
   root.scale.setScalar(1-age*age)
  }
  function piece(cut:WildlifePart|Flora,c:number,u:number,v:number,w:number,a:number,b=a,d=a,angle=0,joint?:T.Object3D){
   obj.position.set(u,v,w);obj.scale.set(a,b,d);obj.rotation.set(0,0,angle);obj.updateMatrix()
   let parts=buckets.get(cut)
   if(!parts){parts=[];buckets.set(cut,parts)}
   parts.push({c,matrix:joint?obj.matrix.clone():base.matrix.clone().multiply(obj.matrix),joint})
  }
  const eyes=(h:number,z:number,dx=.15)=>{for(const s of [-1,1])piece('eye',dark,s*dx,h,z,.061,.081,.044)}
  if(i===0&&id==='home'){
   // Fruit ornaments occupy the decorative postman's old points, preserving the seed.
   piece('rabbitCheeks',0xf56dac,0,.48,0,.51,.5,.47)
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
   const rig=anchor()
   const pose=wildlife(rig,kind,tint,(joint,cut,c,x,y,z,w,h,d,roll)=>piece(cut,c,x,y,z,w,h,d,roll,joint))
   animate.push(moveAnimal(rig,kind,x,y,z,yaw,ordinal,pose))
  }else if(i===3||i===4){
   // Hinge the entire plant below the flower so the petals stay attached.
   const rig=anchor(),stem=new T.Object3D(),sense=approach(x,z,yaw,1.72)
   rig.add(stem)
   const phase=x*.22+z*.13,amplitude=i===3?.049:.084
   animate.push((t,p)=>{
    const {side,front}=sense(p)
    const wind=amplitude*(Math.sin(t*1.55+phase)+.32*Math.sin(t*3.36+phase*2))
    stem.rotation.set(-.36*front,0,wind+.36*side)
    if(id==='home'&&i===3)pickup(stem)
    rig.updateMatrixWorld(true)
   })
   if(i===3){
    piece('pin',0x368851,0,.25,0,.054,.345,.056,0,stem)
    const lily=ordinal%3===1
    const hue=id==='home'&&lily?0xff9d9c:tint
    const width=.95+.15*Math.sin(phase)
    piece(lily?'starcup':'marigold',hue,0,.55,0,width,1,width,.11*Math.sin(phase),stem)
    piece('spark',0xffc645,0,.598,0,.117,.082,.112,0,stem)
   }else for(let k=-2;k<=2;k++)piece('leaf',tint,k*.22,.41,k%2*.19,.135,.72+.22*Math.cos(k),.13,-k*.42,stem)
  }else if(id==='desert'){
   piece('pin',tint,0,.88,0,.33,1.05,.33)
   for(const s of [-1,1])piece('pin',tint,s*.37,.94,0,.19,.46,.2,-s*.59)
  }else{
   const hue=id==='home'?0xffffff:id==='ice'?0xb5e9ff:id==='moon'?0xdbbcff:0xffdbbf
   const size=.78+.16*Math.sin(x+z)
   const clump=id==='home'?new T.Object3D():undefined
   if(clump){
    const rig=anchor()
    rig.add(clump)
    animate.push(()=>{pickup(clump);rig.updateMatrixWorld(true)})
   }
   piece(ordinal%3?'toadstool':'bellcap',hue,0,0,0,size,size,size,0,clump)
   if(ordinal%3===2)piece('bellcap',hue,.34,.02,.15,.5,.53,.5,-.22,clump)
  }
 }
 parent.userData.wildlifeCount=wildlifeCount
 const mat=new T.MeshStandardMaterial({roughness:.77,vertexColors:true})
 const ink=new T.MeshStandardMaterial({roughness:.77})
 const fur=textured(new T.MeshStandardMaterial({vertexColors:true,roughness:.91}),'fur')
 const result=new T.Matrix4(),movingBatches:T.InstancedMesh[]=[]
 for(const [cut,parts] of buckets){
  const geometry=(isFlora(cut)?atelierGeometry(cut):wildlifeGeometry(cut)).clone()
  if(id==='home'&&cut==='rabbitCheeks')geometry.name='head'
  const detail=cut==='eye'||cut==='streak'||cut==='spark'||cut==='beak'
  if(!detail&&!isFlora(cut))tintGeometry(geometry,['wing','leaf','plume','primaryLeft','primaryRight'].includes(cut)?'feather':id==='deep'?'glaze':'fur')
  const coat=['hare','lop','haunch','dune','nut','brush','coil','pinna','finch','owl','chick','primaryLeft','primaryRight'].includes(cut)
  const mesh=new T.InstancedMesh(geometry,detail?ink:coat?fur:mat,parts.length)
  const moving:number[]=[]
  parts.forEach((p,i)=>{
   if(p.joint)moving.push(i)
   else mesh.setMatrixAt(i,p.matrix)
   mesh.setColorAt(i,new T.Color(p.c))
  })
  if(moving.length){
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);movingBatches.push(mesh)
   animate.push(()=>{
    for(const i of moving){
     const p=parts[i]!
     mesh.setMatrixAt(i,result.multiplyMatrices(p.joint!.matrixWorld,p.matrix))
    }
    mesh.instanceMatrix.needsUpdate=true
   })
  }
  mesh.userData.owned=true;mesh.receiveShadow=mesh.castShadow=true
  sceneryBatch(mesh);parent.add(mesh)
 }
 // Evaluate from the supplied clock, including on return from a hidden island.
 const pose=(t:number,p?:Visitor)=>{for(const update of animate)update(t,p)}
 pose(0);for(const mesh of movingBatches){mesh.computeBoundingSphere();mesh.boundingSphere!.radius+=1.4}
 return (t:number,p?:Visitor)=>{
  if(!parent.visible)return
  if(readForage){pouch=readForage();now=islandNow()}
  pose(t,p)
 }
}
