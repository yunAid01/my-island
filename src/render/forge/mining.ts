import * as T from 'three'
import {nativeToolEffects} from '../../world/gear-dungeon/native-tools.ts'
import type {Specialty} from '../../world/gear-dungeon/specialty-craft.ts'
import {islandSky} from '../../island-time.ts'
import {bagOf,breakVein,ores,picks,ruby,veinCount,veinReady,veinRest} from '../../world/forge/mine.ts'
import {mineFrom as from,mineUntil as until,minePace as pace,swingTime,strikesBy} from '../../world/forge/mine-motion.ts'
export {swingTime,strikesBy} from '../../world/forge/mine-motion.ts'
import type {MineBag} from '../../world/plaza/new-town-save.js'
import {inHand,lampHelmet} from './mine-gear.ts'
import {interior,interiorClear} from '../../world/shops/shop-interiors.ts'
import type {MineScene} from './mine-room.ts'

type Actor={root:T.Group,work:(action:string,t:number)=>void}
type Purse={miles:number,mine?:MineBag}
type Context={specialtyPick?:()=>Specialty|undefined,state:()=>Purse,save:()=>unknown,locked:()=>boolean,now:()=>number,say:(text:string)=>void,notice:(text:string)=>void}
const css=`#mineBag{position:absolute;top:max(12px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right));z-index:11;display:flex;gap:4px 10px;flex-wrap:wrap;max-width:min(52vw,420px);justify-content:flex-end;padding:8px 14px;border-radius:18px;background:#fffaea;color:#5f4636;font-weight:800;font-size:14px;pointer-events:none}
#mineBag span{display:flex;align-items:center;gap:5px;font-variant-numeric:tabular-nums}
#mineBag i{width:13px;height:13px;border-radius:4px;background:var(--ore);box-shadow:inset 0 -3px 0 #00000026;rotate:45deg;scale:.85}
#mineBag[hidden]{display:none}
#mineBag .new{animation:oreFound .5s}
@keyframes oreFound{40%{scale:1.35}}
@media(max-width:550px){#mineBag{font-size:11.5px;padding:7px 9px;gap:6px;flex-wrap:nowrap;max-width:none}}
@media(prefers-reduced-motion:reduce){#mineBag .new{animation:none}}`
export function mining(scene:MineScene,ctx:Context){
 const style=document.createElement('style');style.textContent=css;document.head.append(style)
 const bag=document.createElement('output');bag.id='mineBag';bag.hidden=true;bag.setAttribute('aria-label','내 광물 가방 · 채광과 광맥은 개인별로 저장돼요.');const title=document.createElement('strong');title.textContent='내 광물';bag.append(title);document.getElementById('game')!.append(bag)
 const counts=ores.map(o=>{const s=document.createElement('span');s.style.setProperty('--ore','#'+o.color.toString(16).padStart(6,'0'));s.title=o.name;s.append(document.createElement('i'),document.createElement('b'));bag.append(s);return s})
 const grips=new Map<number,T.Object3D>(),at=new T.Vector3()
 const effects=()=>nativeToolEffects(ctx.specialtyPick?.(),{region:'home',weather:islandSky().rain>0?'rain':'clear',hour:(new Date(ctx.now()).getUTCHours()+9)%24})
 let helmet:T.Group|undefined,wearer:T.Object3D|undefined,vein=-1,age=0,activePick=effects(),spot:{x:number,z:number,yaw:number}|undefined,struck=0,shown='',checked=-1
 function count(found:readonly number[]=[]){
  const {ores:have}=bagOf(ctx.state()),next=have.join()
  if(next===shown)return
  shown=next;counts.forEach((s,i)=>{s.lastElementChild!.textContent=String(have[i]);s.setAttribute('aria-label',ores[i]!.name+' '+have[i]+'개');s.classList.remove('new');if(found.includes(i)){void s.offsetWidth;s.classList.add('new')}})
 }
 function begin(i:number):string|void{
  if(vein>=0||!Number.isInteger(i)||i<0||i>=veinCount)return
  if(ctx.locked())return '저장 상태를 확인해 줘.'
  const now=ctx.now(),s=ctx.state()
  if(!veinReady(s,i,now)){const left=Math.ceil(((s.mine?.veins[i]??0)-now)/60000);return '방금 캔 자리야. '+Math.min(veinRest/60000,left)+'분 뒤에 다시 반짝일 거야.'}
  vein=i;age=-.3;struck=0;spot=undefined;activePick=effects()
 }
 // Work from the side, so the pickaxe and the rock both stay in view.
 function sideOf(i:number,from:T.Vector3){
  const s=interior('mine').stands.find(s=>s.id==='vein'+i)!
  // The pickaxe is in the right hand: from the left it is on our side.
  for(const side of [-1,1]){const x=s.x+side*1.12,z=s.z+.42;if(interiorClear('mine',x,z))return {x,z,yaw:Math.atan2(s.x-x,s.z-z)}}
  return {x:from.x,z:from.z,yaw:Math.atan2(s.x-from.x,s.z-from.z)}
 }
 function finish(){
  const i=vein;vein=-1
  const found=breakVein(ctx.state(),i,ctx.now(),Math.random,activePick.oreChance);if(!found)return
  ctx.save();scene.ready(i,false);scene.burst(i,found);count(found)
  const kinds=[...new Set(found)].sort((a,b)=>b-a).map(k=>ores[k]!.name+' '+found.filter(n=>n===k).length+'개')
  ctx.say((found.includes(ruby)?'와, 루비다! ':'')+kinds.join(', ')+' 찾았어!')
  if(found.includes(ruby))ctx.notice('반짝! 아주 귀한 루비를 찾았어!')
 }
 function wear(actor:Actor|undefined){
  const head=actor?.root.getObjectByName('portrait-head')
  if(head===wearer)return
  if(helmet)helmet.removeFromParent()
  wearer?.traverse(o=>o.layers.enable(0));wearer=head
  if(!head)return
  // The helmet goes on instead of any hat, which comes back at the door.
  head.traverse(o=>{if(o.name==='boutique-hat')o.traverse(p=>p.layers.disable(0))})
  helmet??=lampHelmet();head.add(helmet)
 }
 return {begin,busy:()=>vein>=0,packet:()=>vein>=0&&age>=0?{action:'mine',age:swingTime(age)}:undefined,
  // Runs after the walking pose each frame while someone is in the cave.
  step(actor:Actor,dt:number,moving:boolean){
   const s=ctx.state(),own=bagOf(s),now=ctx.now()
   bag.hidden=false;count()
   if(Math.floor(now/1000)!==checked){checked=Math.floor(now/1000);for(let i=0;i<veinCount;i++)scene.ready(i,veinReady(s,i,now))}
   wear(own.lamp?actor:undefined)
   scene.lampAt(own.lamp?at.copy(actor.root.position):undefined,actor.root.rotation.y)
   if(vein<0)return
   if(moving){vein=-1;actor.work('',0);return}
   let grip=grips.get(own.pick);if(!grip)grips.set(own.pick,grip=inHand(own.pick))
   const old=actor.root.userData.pick as T.Object3D|undefined;if(old&&old!==grip)old.removeFromParent()
   actor.root.userData.pick=grip
   spot??=sideOf(vein,actor.root.position)
   const p=actor.root.position,u=1-Math.exp(-dt*13),turn=Math.atan2(Math.sin(spot.yaw-actor.root.rotation.y),Math.cos(spot.yaw-actor.root.rotation.y))
   p.x+=(spot.x-p.x)*u;p.z+=(spot.z-p.z)*u;actor.root.rotation.y+=turn*u
   age+=dt/activePick.mineTime;if(age<0)return
   const hits=strikesBy(age),need=picks[own.pick]!.hits
   while(struck<Math.min(hits,need)){struck++;scene.hit(vein)}
   // The last blow opens the vein; the arms finish their swing first.
   if(age*pace>=need*(until-from)){finish();actor.work('',0);return}
   actor.work('mine',swingTime(age))
  },
  leave(actor:Actor){if(vein>=0){vein=-1;actor.work('',0)}bag.hidden=true;checked=-1;wear(undefined)}
 }
}
