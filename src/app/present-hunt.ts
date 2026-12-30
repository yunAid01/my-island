import type {Object3D,Vector3} from 'three'
import {presentMiles,receivePresent,waitText,type PresentCommand,type PresentReply} from '../world/presents/present-round.js'
import type {Settlement} from '../world/land/settlement.ts'
import type {Profile} from '../render/online/profile.ts'
import {giftHunt} from './frame/gift-hunt.ts'

type Context={
 gifts:readonly Object3D[],profile?:Pick<Profile,'state'|'locked'|'change'>|null,home:()=>Settlement,save:()=>unknown,
 ask:(command:PresentCommand)=>Promise<PresentReply>,score:HTMLElement,greet:()=>void,notice:(text:string)=>void,clock?:()=>number
}
// Five found presents ask the server for the miles. It answers how long until
// the next five, and they stay out of sight until it says the wait is over.
export function presentHunt({gifts,profile,home,save,ask,score,greet,notice,clock=()=>performance.now()}:Context){
 const bag=new Set<number>(profile?.state.gifts),all=gifts.length
 // A full set from before there was a reward simply starts over.
 if(home().presents===undefined&&bag.size===all)bag.clear()
 // `ends`: undefined until the server has answered, 0 while there is a hunt.
 let ends:number|undefined,next=0,asking=false,failed=0,shown=''
 const full=()=>bag.size===all
 function show(){
  // Before the first answer, presents of a fresh round might not be due yet.
  const out=ends===0||ends===undefined&&(bag.size>0||!home().presents)
  gifts.forEach((g,i)=>{g.visible=out&&!bag.has(i)})
 }
 const keep=()=>{if(profile)profile.state.gifts=[...bag]}
 async function check(){
  if(asking||profile?.locked())return
  asking=true
  try{
   const seen=home().presents,claim=full()&&seen!==undefined
   const reply=await ask(claim?{op:'presentClaim',seen}:{op:'presentRead'})
   // Another device may have moved this save on; leave it alone, ask later.
   if(profile?.locked())throw Error('save is locked')
   const waited=!!ends,paid=receivePresent(home(),reply)
   if(paid||claim)bag.clear()
   if(paid||claim||seen===undefined){keep();save()}
   failed=0;ends=reply.left?clock()+reply.left:0
   next=full()?clock():reply.left?ends:Infinity
   if(paid)notice('선물 다섯 개를 다 찾아서 '+presentMiles+'마일을 받았어! 새 선물은 '+waitText(reply.left)+' 뒤에 와.')
   else if(waited&&!ends)notice('섬에 새 선물 다섯 개가 숨었어! 찾아볼까?')
   show()
  }catch{next=clock()+Math.min(300000,5000*2**failed++)}
  finally{asking=false}
 }
 const label=(now:number)=>full()?'선물  확인 중':ends===undefined&&home().presents&&!bag.size?'선물  …':
  ends?'선물  '+waitText(ends-now)+' 뒤':'선물  '+bag.size+' / '+all
 function tick(){
  const now=clock()
  if(now>=next&&!asking&&!profile?.locked())void check()
  const text=label(now)
  if(text!==shown)score.textContent=shown=text
 }
 show();tick()
 return {
  tick,found:()=>bag.size,
  walk:(t:number,at:Vector3)=>giftHunt(gifts,t,at,i=>{
   bag.add(i);keep();save();greet()
   if(full())next=0
   notice(full()?'선물을 다 찾았어! 보상을 받아 올게.':'선물을 찾았어!  '+bag.size+' / '+all)
   tick()
  }),
  // A phone that slept may be behind; the server knows the time that is left.
  wake:()=>{if(ends)next=0}
 }
}
