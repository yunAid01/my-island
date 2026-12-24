import {spanFor} from './scale.ts'
import {fields} from './fields.ts'
import {habitatLimit} from './forage-save.js'
import {nearOrchard} from './orchard.ts'
import {nearMeadow} from './meadow.ts'
import {historicalStage} from './concert.ts'
import {nearYard} from './yard.ts'
import {settle} from './community.ts'
import {ground} from './journey.ts'
import {harbor} from './harbor.ts'
import type {Region} from './terrain.ts'

export const kinds={
 home:['분홍 열매','토끼','참새','데이지','클로버','버섯'],
 sky:['종지기 구름이','구름토끼','파랑새','별꽃','하늘고사리','솜방울'],
 lava:['대장장이 불콩','불도마뱀','붉은박쥐','불꽃백합','잿빛고사리','용암버섯'],
 ice:['빙하 안내원 소복','북극여우','펭귄','눈꽃','은빛솔풀','눈송이버섯'],
 amazon:['탐험가 망고','청개구리','큰부리새','라플레시아','고사리','열대버섯'],
 deep:['잠수사 진주','흰동가리','가오리','말미잘','다시마','빛해파리'],
 desert:['길잡이 모래','사막여우','왕도마뱀','선인장꽃','용설란','기둥선인장'],
 moon:['관측사 미리','달토끼','별가루새','야광꽃','월석풀','별송이'],
 squirrel:['도토리 상인 밤톨','검은다람쥐','흰다람쥐','국화','단풍나무','밤버섯']
} as const
// Preserve every location in the seeded habitat. The visible sample always
// includes the first individual of each species, even on a small sky shelf.
export function visibleWildlife(ordinal:number){
 return ordinal%5===0||ordinal%5===2||ordinal%5===4
}
// Legacy slot 364 is the water-blue dragonfly flower. Keep its wire identity
// and shift the road-intersecting anchor only, after seeded thinning.
export const dragonflyFlower={slot:364,x:2.65,z:30.42} as const
export function habitat(id:Region,seed:number){
 const span=spanFor(id)
 const result:{kind:string,index:number,x:number,y:number,z:number,yaw:number}[]=[]
 let state=seed+493
 const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const lots=settle(id,seed).residents
 const port=harbor(id,seed)
 const radius=span*(id==='home'?20:12)
 for(let i=0;i<4600&&result.length<(id==='home'?habitatLimit:272);i++){
  const local=i<26
  const x=local?port.x+(rnd()-.5)*19:(rnd()*2-1)*radius
  const z=local?port.start-rnd()*14:(rnd()*2-1)*radius
  if(id==='home'&&Math.hypot(x,z)<11||Math.abs(x-port.x)<2.4&&z>port.start-4)continue
  if(id==='home'&&Math.abs(x)<=8&&z>=port.start-8)continue
  if(lots.some(h=>Math.abs(x-h.x)<=2.5&&Math.abs(z-h.z+.8)<=3.1))continue
  const y=ground(id,seed,x,z,id==='home')
  if(y===null||id!=='deep'&&y<-.65)continue
  if(result.some(p=>(p.x-x)**2+(p.z-z)**2<7))continue
  if(id==='sky'&&(z<0&&Math.abs(x+span)<12||Math.abs(x-7*span)<5&&z>5*span))continue
  const n=result.length
  const index=n%65===0?0:n%10===1?1:n%10===2?2:3+n%3
  result.push({kind:kinds[id][index]!,index,x,y:ground(id,seed,x,z)??y,z,yaw:(rnd()-.5)*2.5})
 }
 // Thin after placement, so every remaining plant and critter keeps its seeded location.
 const counts=[0,0,0,0,0,0]
 const visible=result.filter(p=>{
  if(id==='home'&&(nearYard(p.x,p.z)||
   fields.some(f=>Math.abs(p.x-f.x)<3.6&&Math.abs(p.z-f.z)<3.95)||
   nearMeadow(p.x,p.z)||nearOrchard(p.x,p.z)||historicalStage(p.x,p.z)||
   Math.abs(p.x+7.6)<3.5&&Math.abs(p.z-12.8)<2.8||
   lots.some(h=>Math.abs(p.x-h.x)<2.8&&Math.abs(p.z-h.z-2.88)<2.1)))return false
  if(p.index!==1&&p.index!==2&&!(id==='deep'&&p.index===5))return true
  return ++counts[p.index]!%5!==0
 })
 if(id==='home'&&seed===0){
  const flower=visible[dragonflyFlower.slot]
  if(flower?.index===3&&Math.abs(flower.x-1.57)<.05&&Math.abs(flower.z-30.42)<.05){
   flower.x=dragonflyFlower.x;flower.z=dragonflyFlower.z
   flower.y=ground(id,seed,flower.x,flower.z)??flower.y
  }
 }
 return visible
}
