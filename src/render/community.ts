import {dwelling} from './dwellings.ts'
import {resident} from './residents.ts'
import {monster} from './monster.ts'
import {cottage} from './village.ts'
import {rareAnimal} from './rare.ts'
import * as T from 'three'
import {group,box,batch} from './toys.ts'
import {span,rise,ground} from '../world/journey.ts'
import {settle,foundation} from '../world/community.ts'
import {ids,type Region} from '../world/terrain.ts'

function doorSign(cabin:T.Group,name:string){
 // A single painted face per house, outside the string lights.
 box(cabin,0x80472c,0,1.86,1.412,1.43,.41,.14)
 if(typeof document==='undefined')return
 const canvas=document.createElement('canvas')
 canvas.width=384;canvas.height=144
 const pen=canvas.getContext('2d')!
 pen.fillStyle='#fff2cf'
 pen.beginPath();pen.roundRect(0,0,384,144,24);pen.fill()
 pen.font='900 94px sans-serif'
 pen.textAlign='center';pen.textBaseline='middle';pen.fillStyle='#673923'
 pen.fillText(name+'의 집',192,78,355)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const sign=new T.Mesh(new T.PlaneGeometry(1.34,.35),new T.MeshBasicMaterial({map,alphaTest:.5}))
 sign.position.set(0,1.86,1.488)
 cabin.add(sign)
}

export type Local={name:string,x:number,z:number,index:number,model:T.Group}
export let local:Local|undefined
export function community(parent:T.Object3D,id:Region,seed:number){
 const {residents,wild}=settle(id,seed)

 const colors=[0x429858,0xde4135,0x56afb8,0x4778d7,0x45a979,0x994eb9,0xda822f,0xbb5341]
 const houses=group(parent)
 const floorAt=(x:number,z:number)=>ground(id,seed,x,z)
 const actors=[...residents,...wild].map((p,i)=>{
  const model=new T.Group()
  const rare='rare' in p&&p.rare
  let perform:ReturnType<typeof resident>|undefined
  const hat=colors[(ids.indexOf(id)+i)%8]!
  if(i<4){
   const x=p.x,z=p.z-1.45
   const y=ground(id,seed,x,z)
   if(y!==null&&id==='home'){
    const lot=group(houses,x/span,y/rise,z/span)
    lot.scale.set(1/span,1.41/rise,1/span)
    const cabin=cottage(lot,0,0,hat)
    cabin.rotation.y=x<0?.15:-.15
    doorSign(cabin,p.name)
    // Walk from the rotated threshold to the lane in level world space.
    for(let j=0;j<5;j++){
     const step=box(lot,j%2?0xf4d4ac:0xe6b488,-Math.sign(x)*(.27-.057*j),
      .006,1.928+.445*j,1.05-.054*j,.038,.405)
     step.rotation.y=cabin.rotation.y*(1-j/4)
    }
   }else if(id!=='home'){
    const {high,low}=foundation(id,seed,x,z)!
    const house=group(houses,x/span,(high+.05)/rise,z/span)
    house.scale.set(1/span,1/rise,1/span)
    dwelling(house,id,i)
    const stone=id==='ice'||id==='sky'?0xbed7ea:id==='deep'||id==='moon'?0x696e9c:0x805340
    const depth=high-low+.27
    box(house,stone,0,-depth/2,0,3.02,depth,2.46)
    for(let j=0;j<4;j++){
     const h=(high+.05-ground(id,seed,x,z+2.8)!)*(j+1)/5
     box(house,j%2?stone:0xdbaf87,0,-(depth+h)/2,1.41+.34*j,1.27+.11*j,depth-h,.35)
    }
   }
   // Home residents use the interactive human rigs in neighbors.ts.
   if(id==='home')return null
   perform=resident(model,id,i)
  }else if(rare){
   rareAnimal(model,id)
  }
  parent.add(model)
  const move=i>=4&&!rare?monster(model,id,i%2):null
  if(!move&&!perform)batch(model)
  model.scale.set(1/span,1/rise,1/span)
  return {model,p,rare,move,perform}
 })
 batch(houses)
 let last=-1
 return (t:number,player?:T.Vector3)=>{
  const dt=t-last
  last=t
  if(player)local=undefined
  let range=3.15
  let indicator='',nearest=6
  actors.forEach((actor,i)=>{
   if(!actor)return
   const {model,p,rare,move,perform}=actor
   const neighbor=i<4
   const a=t*.55+i*2.4
   const pair=residents[i^1]
   const meet=neighbor?.5*T.MathUtils.smoothstep(Math.sin(t*.33),-.6,.65):0
   const stride=neighbor?Math.min(.68,3/Math.hypot(pair!.x-p.x,pair!.z-p.z)):.68
   const x=neighbor?p.x+(pair!.x-p.x)*meet*stride:p.x+1.74*Math.cos(a)
   const z=neighbor?p.z+2.2+.44*Math.sin(a)+(pair!.z-p.z)*meet*stride:p.z+1.41*Math.sin(a)
   const floor=ground(id,seed,x,z)
   const u=floor===null?p.x:x,v=floor===null?p.z:z
   const y=floor??ground(id,seed,u,v)!
   const flies=rare?['sky','deep','lava'].includes(id):i%2
   const float=move?move(t,a):neighbor?0:flies?1.15+.32*Math.sin(3*a):.14*Math.abs(Math.sin(4*a))
   const dist=player?Math.hypot(u-player.x,v-player.z):999
   const face=dist<4?Math.atan2(player!.x-u,player!.z-v):0
   if(perform){
    const dx=u-model.position.x*span,dz=v-model.position.z*span
    const d=Math.hypot(dx,dz)
    const moving=dt>0&&dt<=.3&&d<.65
    const speed=moving?Math.min(1,d/dt):0
    const idle=meet>.36?Math.atan2(pair!.x-u,pair!.z-v):0
    const direction=speed>.12?Math.atan2(dx,dz):dist<4?face:idle
    const turn=direction-model.rotation.y
    model.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(moving?1-Math.exp(-dt*9):1)
    const aim=face-model.rotation.y
    const look=T.MathUtils.clamp(Math.atan2(Math.sin(aim),Math.cos(aim)),-.68,.68)
    perform(t,u,v,model.rotation.y,speed,dist<4,look,floorAt,y)
   }else model.rotation.y=dist<4?face:Math.atan2(-1.74*Math.sin(a),1.41*Math.cos(a))
   model.position.set(u/span,(y+float)/rise,v/span)
   if(!rare&&dist<range){
    range=dist;local={name:p.name,x:u,z:v,index:i,model}
   }
   if(dist<nearest&&model.visible){
    nearest=dist
    indicator=neighbor?p.name+'  ·  '+(id==='moon'?(i%2?'하늘섬과 전쟁 중이라 저쪽 분화구를 지키고 있어.':'기차는 중립이야. 하늘섬 친구도 탈 수 있어.'):id==='sky'?(i%2?'달나라섬과의 전쟁이 끝나면 다시 편지를 부칠 거야.':'달에서 오는 신호를 보고 있어. 구름길은 우리가 지켜!'):meet>.36?pair!.name+'랑 산책 중이야!':'우리 마을에 온 걸 환영해!'):(rare?'★ 희귀종 발견  ':'야생 몬스터  ')+p.name
   }
  })
  return indicator
 }
}
