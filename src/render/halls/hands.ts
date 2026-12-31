import * as T from 'three'
import {ahead,isPlant,nameOf,nearestBed,refusals,refuse,setDown,shift,type Bed} from '../../world/halls/layout.ts'
import type {Settlement} from '../../world/land/settlement.ts'
import type {Hall} from '../../world/halls/own-rooms.ts'
import {held} from '../../world/halls/market.ts'
import {plantModel} from './models.ts'
import {lawnTop} from './plantings.ts'
export type Visitor={x:number,z:number,yaw:number}
type Link={own:()=>boolean,locked:()=>boolean,hall:Hall,home:()=>Settlement,beds:()=>readonly Bed[],now:()=>number,saved:()=>void,say:(text:string)=>void,care:(i:number)=>void}
/** What you hold over the ground: a see-through copy walks ahead of you until it is set down. */
export function gardenHands(scene:T.Scene,link:Link){
 let kind:number|undefined,moving=-1,last:Visitor|undefined
 const paint=new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.62,depthWrite:false,roughness:.8}),ghost=new T.Mesh(undefined,paint);ghost.visible=false
 const mark=new T.Mesh(new T.RingGeometry(.4,.47,36).rotateX(-Math.PI/2),new T.MeshBasicMaterial({transparent:true,opacity:.9,depthWrite:false}));ghost.name='garden-ghost';mark.visible=false;scene.add(ghost,mark)
 const stop=document.createElement('button');stop.className='gardenStop';stop.type='button';stop.textContent='그만 놓기';stop.hidden=true;document.getElementById('game')?.append(stop)
 function clear(){kind=undefined;moving=-1;ghost.visible=mark.visible=false;stop.hidden=true}
 stop.onclick=()=>{clear();stop.blur()}
 function take(next:number,from=-1){kind=next;moving=from;ghost.geometry=plantModel(next,3).geometry;stop.hidden=false;if(last)aim(last)}
 function aim(p:Visitor){
  const at=ahead(p.x,p.z,p.yaw,kind!),no=refuse(link.beds(),kind!,at.x,at.z,moving,at.turn)
  ghost.visible=mark.visible=true;ghost.position.set(at.x,lawnTop,at.z);ghost.rotation.y=at.turn*Math.PI/4;mark.position.set(at.x,lawnTop+.02,at.z)
  paint.color.setHex(no?0xff9a8a:0xffffff);(mark.material as T.MeshBasicMaterial).color.setHex(no?0xe4573f:0xfffbe0)
  return {...at,no}
 }
 return {
  take,clear,holding:()=>kind!==undefined,moving:()=>moving,
  prompt(p:Visitor){
   last=p
   if(kind!==undefined){const {no}=aim(p);return no?'다른 자리 찾기':nameOf(kind)+(moving>=0?' 옮겨 놓기':isPlant(kind)?' 심기':' 놓기')}
   const i=nearestBed(link.beds(),p.x,p.z)
   return i<0?undefined:nameOf(link.beds()[i]!.kind)+(link.own()?(isPlant(link.beds()[i]!.kind)?' 돌보기':' 살펴보기'):' 보기')
  },
  action(p:Visitor){
   if(kind===undefined){const i=nearestBed(link.beds(),p.x,p.z);if(i<0)return false;link.care(i);return true}
   if(link.locked()){link.say('저장 상태를 확인해 줘.');return true}
   const {x,z,turn,no}=aim(p),home=link.home(),what=kind
   if(no){link.say(refusals[no]);return true}
   if(moving>=0){const wrong=shift(home,link.hall,moving,x,z,turn);if(wrong){link.say(refusals[wrong]);return true}clear();link.saved();link.say('여기로 옮겼어!');return true}
   const wrong=setDown(home,link.hall,what,x,z,turn,link.now())
   if(wrong){link.say(wrong==='none'?'가방에 남은 게 없어.':refusals[wrong]);if(wrong==='none')clear();return true}
   link.saved();const left=held(home,what)
   link.say(nameOf(what)+(isPlant(what)?' 심었어!':' 놓았어!')+(left?' '+left+'개 남았어.':''));if(!left)clear()
   return true
  }
 }
}
