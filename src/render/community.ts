import {carve} from './carvings.ts'
import {monster} from './monster.ts'
import {cottage} from './village.ts'
import {rareAnimal} from './rare.ts'
import * as T from 'three'
import {group,box,batch} from './toys.ts'
import {span,rise,ground} from '../world/journey.ts'
import {settle} from '../world/community.ts'
import {ids,type Region} from '../world/terrain.ts'

export function community(parent:T.Object3D,id:Region,seed:number){
 const {residents,wild}=settle(id,seed)
 const ink=0x402c36,pearl=0xfff6d3
 const colors=[0x429858,0xde4135,0x56afb8,0x4778d7,0x45a979,0x994eb9,0xda822f,0xbb5341]
 const theme=colors[ids.indexOf(id)]!
 const houses=group(parent)
 const actors=[...residents,...wild].map((p,i)=>{
  const model=group(parent)
  const rare='rare' in p&&p.rare
  const fur=i<4?[0xffbc87,0xffebce,0xbc895c,0xffafbb][i]!:i%2?theme:0x535077
  const hat=colors[(ids.indexOf(id)+i)%8]!
  if(i<4){
   const x=p.x,z=p.z-1.45
   const y=ground(id,seed,x,z)
   if(y!==null&&id==='home'){
    const lot=group(houses,x/span,y/rise,z/span)
    lot.scale.set(1/span,1.41/rise,1/span)
    const cabin=cottage(lot,0,0,hat)
    cabin.rotation.y=x<0?.15:-.15
    // Walk from the rotated threshold to the lane in level world space.
    for(let j=0;j<5;j++){
     const step=box(lot,j%2?0xf4d4ac:0xe6b488,-Math.sign(x)*(.27-.057*j),
      .006,1.928+.445*j,1.05-.054*j,.038,.405)
     step.rotation.y=cabin.rotation.y*(1-j/4)
    }
   }else if(y!==null&&id!=='deep'){
    const house=group(houses,x/span,y/rise,z/span)
    house.scale.set(1/span,1/rise,1/span)
    box(house,0x996349,0,-.52,0,3,1.36,2.44)
    box(house,pearl,0,1,0,2.94,2.2,2.41)
    for(let j=0;j<4;j++)box(house,hat,0,2.12+j*.27,0,3.52-.68*j,.39,2.87-.46*j)
    box(house,0x844a38,0,.8,1.23,.94,1.53,.1)
    carve('spark',house,0xffce4d,.27,.8,1.32,.065)
    for(const s of [-1,1])box(house,0x64cdcf,s*.97,1.19,1.23,.54,.67,.1)
   }
   carve('coat',model,hat,0,.62,0,.48,.6,.43)
   carve('chest',model,pearl,0,.665,.418,.216,.183,.06)
   carve('spark',model,0xffba42,0,.638,.482,.092,.092,.029)
   carve('head',model,fur,0,1.42,0,.72,.64,.63)
   for(const s of [-1,1]){
    carve('ear',model,fur,s*.45,1.96,0,.17,i%2?.36:.2,.18).rotation.z=-s*.29
    carve('eye',model,ink,s*.24,1.46,.626,.061,.09,.047)
    carve('spark',model,pearl,s*.24-.012,1.49,.674,.022)
    carve('streak',model,0xff827e,s*.41,1.33,.62,.1,.064,.05)
    carve('paw',model,fur,s*.53,.62,0,.154,.32,.157)
    carve('paw',model,ink,s*.231,.15,.09,.18,.15,.25)
   }
   carve('chest',model,pearl,0,1.26,.632,.19,.14,.11)
   carve('beak',model,ink,0,1.33,.75,.074,.045,.04)
  }else if(rare){
   rareAnimal(model,id)
  }
  const move=i>=4&&!rare?monster(model,id,i%2):null
  if(!move)batch(model)
  model.scale.set(1/span,1/rise,1/span)
  return {model,p,rare,move}
 })
 batch(houses)
 return (t:number,player?:T.Vector3)=>{
  let indicator='',nearest=6
  actors.forEach(({model,p,rare,move},i)=>{
   const neighbor=i<4
   const a=t*.55+i*2.4
   const pair=residents[i^1]
   const meet=neighbor?.5*T.MathUtils.smoothstep(Math.sin(t*.33),-.6,.65):0
   const x=neighbor?p.x+(pair!.x-p.x)*meet*.68:p.x+1.74*Math.cos(a)
   const z=neighbor?p.z+(id==='home'?2.88:.65)+.44*Math.sin(a)+(pair!.z-p.z)*meet*.68:p.z+1.41*Math.sin(a)
   const floor=ground(id,seed,x,z)
   const u=floor===null?p.x:x,v=floor===null?p.z:z
   const y=floor??ground(id,seed,u,v)!
   const flies=rare?['sky','deep','lava'].includes(id):i%2
   const float=move?move(t,a):neighbor?.045*Math.abs(Math.sin(a*7)):flies?1.15+.32*Math.sin(3*a):.14*Math.abs(Math.sin(4*a))
   model.position.set(u/span,(y+float)/rise,v/span)
   const dist=player?Math.hypot(u-player.x,v-player.z):999
   model.rotation.y=dist<4?Math.atan2(player!.x-u,player!.z-v):neighbor?Math.atan2(pair!.x-u,pair!.z-v)*meet*2:Math.atan2(-1.74*Math.sin(a),1.41*Math.cos(a))
   model.rotation.z=neighbor&&dist<4?.13*Math.sin(t*5):0
   if(dist<nearest){
    nearest=dist
    indicator=neighbor?p.name+'  ·  '+(meet>.36?pair!.name+'랑 산책 중이야!':'우리 마을에 온 걸 환영해!'):(rare?'★ 희귀종 발견  ':'야생 몬스터  ')+p.name
   }
  })
  return indicator
 }
}
