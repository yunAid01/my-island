import {laterRoom} from '../../../app/later-room.ts'
import {baitKinds} from '../../../world/fishing/gear/bait.ts'
import {boxBaits,boxFloats,takeFromBox,type BoxItem} from '../../../world/fishing/gear/tackle-box.ts'
import {castIsleBait} from '../../../world/fishing/gear/isle-bait.ts'
import {touch} from '../../hud/key-label.ts'
import type {Context} from './context.ts'

type Spot={x:number,z:number}
type Lend=Pick<Context,'inventory'|'saveInventory'|'profile'|'region'|'reset'|'notice'|'restock'|'bait'>
const css='#game #tackleSwap{background:#fffbea;color:#5f4636;white-space:nowrap}'
/** Changing bait and float where one stands. The button beside the rod says what is on the hook now. */
export function tackleSwap(ctx:Lend,busy:()=>boolean){
 const style=document.createElement('style');style.textContent=css;document.head.append(style)
 const button=document.createElement('button');button.id='tackleSwap';button.hidden=true
 button.setAttribute('aria-keyshortcuts','L');document.getElementById('quick')!.before(button)
 const box=laterRoom(()=>import('../gear/tackle-box.ts').then(m=>m.tackleBox(ctx.reset)),ctx.notice)
 // Offered with the rod in hand, and for a while where one has just fished without it.
 let water='',next=0,rod=-1,stood={x:0,z:0,until:-1}
 function take(item:BoxItem){
  const home=ctx.inventory()
  if(ctx.profile?.locked()){ctx.notice('저장 상태를 먼저 확인해 줘.');return}
  const before=(['bait','isleBait','fishingKit'] as const).map(key=>[key,structuredClone(home[key])] as const)
  if(!takeFromBox(home,ctx.region(),water,item)){ctx.notice('지금은 바꿀 수 없어. 가방을 확인해 줘.');return}
  if(ctx.saveInventory())ctx.notice(item.name+(item.kind==='float'?' · 찌를 바꿨어!':' · 이제 이 미끼를 써!'))
  else{for(const [key,old] of before)if(old===undefined)delete home[key];else Object.assign(home,{[key]:old});ctx.notice('저장하지 못해서 그대로 뒀어. 다시 시도해 줘.')}
  next=0
 }
 function ask(){box.use(room=>{if(!busy()&&water)room.show({baits:boxBaits(ctx.inventory(),ctx.region(),water),floats:boxFloats(ctx.inventory()),take,shop:ctx.restock})})}
 button.onclick=ask
 return {
  /** The rod is in hand and could be cast. */
  held(t:number){rod=t},
  /** Told every frame which water lies ahead, or '' when nobody could cast. */
  offer(near:string,p:Spot,t:number){
   const ahead=near&&(Math.abs(t-rod)<.4||t<stood.until&&Math.hypot(p.x-stood.x,p.z-stood.z)<3)?near:''
   if(ahead!==water){water=ahead;next=0}
   if(button.hidden===!!water)button.hidden=!water
   if(!water||t<next&&t>next-1)return
   next=t+.3
   const on=boxBaits(ctx.inventory(),ctx.region(),water).find(b=>b.on),label=(touch?'':'L · ')+on!.name+' '+on!.count+' · 바꾸기'
   if(button.textContent!==label)button.textContent=label
  },
  key(e:KeyboardEvent){
   if(e.code!=='KeyL'||button.hidden)return false
   e.preventDefault();if(!e.repeat)ask()
   return true
  },
  /** Takes one bait for a cast. When that kind has run out, whatever else is in the bag is offered. */
  load(at:string,p:Spot,t:number){
   const home=ctx.inventory(),list=boxBaits(home,ctx.region(),at),on=list.find(b=>b.on)!
   if(!on.count){
    ctx.notice(baitKinds[on.index]!.name+'이 부족해. '+(list.some(b=>b.count)?'다른 미끼를 골라 줘.':'미끼를 준비해 줘.'))
    if(list.some(b=>b.count)){water=at;ask()}else ctx.restock()
    return
   }
   stood={x:p.x,z:p.z,until:t+90}
   if(!(on.kind==='isle'?castIsleBait(home,on.id,ctx.saveInventory):ctx.bait())){ctx.notice('미끼 사용을 저장하지 못했어. 다시 시도해 줘.');return}
   return {lure:on.kind==='isle'?on.id:'',quality:on.kind==='isle'?0:on.index}
  }
 }
}
