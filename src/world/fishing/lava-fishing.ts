import {lavaFlow} from '../land/lava-flow.ts'
import {walkingGround} from '../travel/journey.ts'
import {height,type Region} from '../land/terrain.ts'
import {spanFor} from '../land/scale.ts'
import {rise} from '../harbor/harbor.ts'
import {islandPaths} from '../land/island-paths.ts'
import {ownsRod,buyRod} from './gear/fishing-rods.ts'
import type {Settlement} from '../land/settlement.ts'
import {atCounter} from '../shops/port-shops.ts'
type Spot={kind:'lava',yaw:number,distance:number,level:number}
export const localLavaDraft=()=>typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).get('localContent')==='1'
const hot=(seed:number,x:number,z:number)=>lavaFlow(seed,x,z,islandPaths('lava',seed).lots)
export const molten=(seed:number,x:number,z:number)=>hot(seed,x,z)>.018
export function lavaRodSale(local:boolean,region:Region,seed:number,p:{x:number,y:number,z:number},home:Settlement){
 if(!local||region!=='lava'||!atCounter(region,seed,p))return false
 return buyRod(home,'lava',true)
}
export function lavaCastAllowed(local:boolean,region:Region,seed:number,x:number,z:number,spot:Spot,home:Pick<Settlement,'miles'|'rodRack'>){
 if(!local||region!=='lava'||home.rodRack?.equipped!=='lava'||!ownsRod(home,'lava')||!Number.isFinite(spot.yaw)||!Number.isFinite(spot.distance)||spot.distance<.8||spot.distance>8.25||!safeLavaShore(seed,x,z))return false
 const toX=x+Math.sin(spot.yaw)*spot.distance,toZ=z+Math.cos(spot.yaw)*spot.distance,span=spanFor(region)
 const target=height(region,toX/span,toZ/span,seed)*rise+.09
 return molten(seed,toX,toZ)&&Math.abs(target-walkingGround(region,seed,x,z)!)<=4

}
export function safeLavaShore(seed:number,x:number,z:number){
 const y=walkingGround('lava',seed,x,z)
 return y!==null&&hot(seed,x,z)<-.025&&[-.25,.25].every(d=>hot(seed,x+d,z)<0&&hot(seed,x,z+d)<0)
}
export function lavaTarget(region:Region,seed:number,x:number,z:number,yaw:number):Spot|null{
 if(region!=='lava'||!safeLavaShore(seed,x,z))return null
 const floor=walkingGround(region,seed,x,z)!,span=spanFor(region)
 for(let i=0;i<24;i++){
  const angle=yaw+Math.ceil(i/2)*(i%2?1:-1)*Math.PI/12
  let start=-1,end=-1
  for(let d=.8;d<=8.25;d+=.2){
   const tx=x+Math.sin(angle)*d,tz=z+Math.cos(angle)*d
   if(molten(seed,tx,tz)){if(start<0)start=d;end=d}
   else if(start>=0)break
  }
  if(start<0||end-start<.4)continue
  const distance=(start+end)/2,tx=x+Math.sin(angle)*distance,tz=z+Math.cos(angle)*distance
  const level=height(region,tx/span,tz/span,seed)*rise+.09
  if(Math.abs(level-floor)<=4&&molten(seed,tx,tz))return {kind:'lava',yaw:angle,distance,level}
 }
 return null
}
