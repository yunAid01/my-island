import * as T from 'three'
import {counter} from '../world/port-shops.ts'
import {harbor} from '../world/harbor.ts'
import type {Region} from '../world/terrain.ts'
import {group,box,oval,shape} from './toys.ts'
import {carve} from './carvings.ts'
import {priceTag} from './retail-display.ts'

const pearl=0xfff6da,gold=0xffbd40,wood=0x8f4a35,red=0xef5336
const ring=new T.TorusGeometry(1,.23,8,24)
export const colors={
 home:0x147e82,lava:0x793a38,ice:0x327ab1,sky:0x447ca3,amazon:0x23795f,
 deep:0x75509a,desert:0xae5036,squirrel:0x91432a,moon:0x443770
}
export function portStall(port:T.Group,id:Region,seed:number){
 const accent=colors[id],p=counter(id,seed),dock=harbor(id,seed)
 const deck=group(port,3.42,0,p.z-dock.start)
 deck.name='port-shop-'+id
 for(let i=-3;i<=3;i++)box(deck,i%2?0xcd9059:0xddab72,0,-.14,i*.49,3.48,.27,.478)
 for(const x of [-1.32,1.32])for(const z of [-1.33,1.33]){
  box(deck,wood,x,-2,z,.24,4.36,.24)
  box(deck,accent,x,.18,z,.31,.14,.31)
 }
 const g=group(deck)
 g.rotation.y=-1.06
 for(const s of [-1,1]){
  box(g,accent,s*1.12,1.19,-.48,.16,2.38,.17)
  box(g,wood,s*1.12,2.32,.18,.086,.085,1.37)
  box(g,wood,s*1.12,2.21,.82,.038,.23,.038)
  oval(g,gold,s*1.12,2.03,.82,.114,.175,.114)
 }
 box(g,accent,0,.54,.3,2.62,1.08,1.02)
 box(g,pearl,0,1.11,.3,2.81,.14,1.16)
 for(let i=-3;i<=3;i++)box(g,wood,i*.35,.51,.824,.322,.85,.045)
 box(g,accent,0,.61,.86,1.05,.68,.07)
 const roof=group(g,0,2.38,0)
 const emblem=group(g,0,.61,.94)
 const stock=group(g,0,1.2,.46)
 box(g,wood,0,1.17,.46,2.43,.08,.66)
 for(const side of [-1,1])box(g,accent,side*1.19,1.23,.46,.10,.12,.66)
 for(const x of [-.85,0,.85])priceTag(g,x,1.17,.86)
 const stripe=(a:number,b:number)=>{
  for(let i=-3;i<=3;i++){
   const c=i%2?a:b
   box(roof,c,i*.423,0,0,.43,.15,2.08).rotation.x=.19
   oval(roof,c,i*.423,-.22,1,.216,.2,.083)
  }
 }
 switch(id){
  case 'home':
   stripe(accent,pearl)
   shape(emblem,ring,pearl,0,0,0,.23,.23,.23)
   for(const s of [-1,1])box(emblem,red,s*.23,0,.02,.13,.12,.13)
   for(let i=-2;i<=2;i++)oval(stock,i%2?red:gold,i*.38,.15,0,.19)
   box(roof,pearl,0,.4,0,.53,.82,.52)
   box(roof,red,0,.49,0,.56,.16,.55)
   box(roof,gold,0,.93,0,.41,.28,.41)
   carve('cap',roof,accent,0,1.16,0,.4,.18,.4)
   break
  case 'lava':
   for(let i=0;i<3;i++)box(roof,0x433745,0,i*.19,0,3-i*.47,.22,2-i*.27)
   box(roof,accent,.74,.8,-.22,.55,.85,.58)
   box(roof,0x382f44,.74,1.26,-.22,.72,.18,.72)
   for(let i=-1;i<=1;i++)carve('flame',roof,i?red:gold,.74+i*.16,1.54,-.2,.15,i?.23:.42,.13)
   carve('flame',emblem,gold,0,0,0,.22,.28,.07)
   for(let i=-2;i<=2;i++)box(stock,i%2?0x555264:0xff7337,i*.45,.1,0,.4,.19,.32)
   break
  case 'sky':
   for(let i=-2;i<=2;i++)oval(roof,i%2?0xd0edff:pearl,i*.52,.33-.09*Math.abs(i),0,.64,.44,1.04)
   oval(roof,0xff8b72,0,1.25,0,.49,.61,.49)
   box(roof,wood,0,.69,0,.36,.29,.32)
   for(let i=-2;i<=2;i++)box(stock,i%2?0xffab94:pearl,i*.41,.14,0,.38,.29,.18).rotation.z=i*.12
   box(emblem,pearl,0,0,0,.61,.38,.04)
   for(const s of [-1,1])box(emblem,red,s*.14,.056,.04,.36,.04,.035).rotation.z=s*.62
   break
  case 'ice':
   oval(roof,0xc3ebfa,0,0,0,1.55,.81,1.07)
   for(let i=-3;i<=3;i++)carve('pin',roof,0x84d9ff,i*.39,-.1,.96,.125,i%2?.35:.21,.1).rotation.z=Math.PI
   for(let i=0;i<3;i++)box(emblem,pearl,0,0,0,.07,.54,.08).rotation.z=i*Math.PI/3
   for(let i=-2;i<=2;i++)oval(stock,i%2?0x61b7dc:0xb6f3ff,i*.44,.17,0,.13,.29,.16).rotation.z=.65
   break
  case 'amazon':
   for(let i=-3;i<=3;i++){
    const leaf=oval(roof,i%2?0x459344:0x88bd43,i*.4,.18-.07*Math.abs(i),0,.36,.17,1.21)
    leaf.rotation.set(.18,i*.08,-i*.15)
   }
   for(let i=-2;i<=2;i++){
    oval(stock,gold,i*.43,.2,0,.19,.25,.19)
    carve('leaf',stock,accent,i*.43,.49,0,.16,.13,.08)
   }
   carve('leaf',emblem,0xbae958,0,0,0,.33,.24,.07)
   break
  case 'deep':
   for(let i=-3;i<=3;i++){
    const a=i*.36
    oval(roof,i%2?0xffabcd:0xe58bbd,.91*Math.sin(a),.9*Math.cos(a)-.42,0,.34,.82,.58).rotation.z=-a
   }
   oval(roof,pearl,0,.18,.62,.4)
   oval(emblem,0xffb9e1,0,0,0,.24)
   for(let i=-3;i<=3;i++)oval(stock,i%2?pearl:0x64edda,i*.31,.14,0,.147)
   break
  case 'desert':
   stripe(0xe57637,gold)
   oval(roof,0x16a8a4,0,.12,0,.88,.67,.82)
   oval(roof,gold,0,.87,0,.115,.23,.115)
   for(let i=-2;i<=2;i++){
    oval(stock,i%2?0x38bdb2:0xe38c59,i*.46,.23,0,.21,.26,.21)
    box(stock,gold,i*.46,.47,0,.19,.11,.18)
   }
   carve('spark',emblem,gold,0,0,0,.25,.29,.09)
   break
  case 'squirrel':
   oval(roof,0xd48438,0,.38,0,1.34,.79,.98)
   oval(roof,wood,0,.84,0,1.51,.49,1.05)
   box(roof,wood,0,1.39,0,.21,.42,.2).rotation.z=-.43
   carve('leaf',roof,0x90bc4c,.44,1.5,0,.36,.19,.1)
   for(let i=-2;i<=2;i++){
    oval(stock,0xc57639,i*.4,.18,0,.16,.2,.16)
    oval(stock,wood,i*.4,.31,0,.19,.1,.19)
   }
   oval(emblem,gold,0,-.04,0,.18,.22,.1)
   oval(emblem,pearl,0,.12,0,.23,.11,.11)
   break
  case 'moon':
   box(roof,accent,0,0,0,2.94,.32,1.93)
   box(roof,gold,0,-.06,0,3,.06,1.98)
   oval(roof,gold,0,.84,0,.67,.67,.14)
   oval(roof,accent,.2,1,.09,.57,.57,.12)
   for(let i=-2;i<=2;i++)carve('spark',stock,i%2?gold:pearl,i*.45,.24,0,.18,.23,.09)
   for(const s of [-1,1])carve('spark',roof,pearl,s*.96,.51,0,.21,.31,.12)
   box(emblem,pearl,0,0,0,.67,.34,.07)
   box(emblem,red,.15,0,.05,.043,.34,.04)
 }
}
