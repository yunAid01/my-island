import {baitFish,isleBaits,type BaitShape,type IsleBait} from '../../../world/fishing/catalog/bait-fish.js'
import {baitsOf,buyIsleBait,isleBaitCount,isleBaitOn,useIsleBait} from '../../../world/fishing/gear/isle-bait.ts'
import {ids,names,type Region} from '../../../world/land/terrain.ts'
import type {Settlement} from '../../../world/land/settlement.ts'
const hex=(n:number)=>'#'+n.toString(16).padStart(6,'0')
// c: body colour, a: accent. Every shape sits in the same 44 px box.
const shapes:Record<BaitShape,(c:string,a:string)=>string>={
 ball:(c,a)=>`<circle cx="15" cy="27" r="9" fill="${c}"/><circle cx="30" cy="28" r="8" fill="${c}"/><circle cx="23" cy="16" r="9" fill="${c}"/><g fill="${a}" stroke="none"><circle cx="13" cy="25" r="2"/><circle cx="18" cy="30" r="1.700"/><circle cx="31" cy="26" r="2"/><circle cx="21" cy="13" r="2"/><circle cx="26" cy="18" r="1.700"/></g>`,
 shrimp:(c,a)=>`<path d="M32 9C16 5 7 15 10 25c2 8 11 11 19 8l5 4 1-7 5-3-8-2c-7 3-12 1-13-4-1-4 4-7 11-6Z" fill="${c}"/><path d="M16 14l5 6M11 23l8 0M17 32l4-6M32 9q6-4 9-2M32 11q6 0 9 4" fill="none"/><circle cx="28" cy="12" r="1.500" fill="${a}"/>`,
 grub:(c,a)=>`<path d="M6 28c0-9 8-8 10-13s11-7 15-1 9 4 8 12-9 8-12 5-6 7-13 6-8-4-8-9Z" fill="${c}"/><path d="M15 17q5 3 5 9M24 11q3 5 1 11M32 14q-1 6-6 9" fill="none" stroke="${a}" stroke-width="2.500"/><circle cx="34" cy="22" r="1.600" fill="#4a3428" stroke="none"/>`,
 leaf:(c,a)=>`<path d="M7 34C5 18 17 6 38 7c1 20-11 32-27 29Z" fill="${c}"/><path d="M6 39 31 14M15 30l-1-9M20 25l0-10M16 30l9 0M21 24l9-1" fill="none" stroke="${a}" stroke-width="2.200"/>`,
 slice:(c,a)=>`<path d="M5 17q17-13 34 0L25 38q-3 3-6 0Z" fill="${c}"/><path d="M5 17q17-13 34 0l-3 5q-14-10-28 0Z" fill="${a}"/>`,
 bug:(c,a)=>`<path d="M9 18 4 14M8 25H3M10 32l-5 4M35 18l5-4M36 25h5M34 32l5 4" fill="none"/><ellipse cx="22" cy="26" rx="13" ry="13" fill="${c}"/><path d="M12 17a10 8 0 0 1 20 0Z" fill="${a}"/><path d="M22 17v22" fill="none"/>`,
 jelly:(c,a)=>`<path d="M13 23q-3 7 1 14M19 24q3 7 0 15M26 24q-3 7 1 15M32 23q3 7-1 13" fill="none" stroke="${a}" stroke-width="3"/><path d="M7 24C6 1 38 1 37 24q-4 3-7 0-4 3-8 0-4 3-8 0-4 3-7 0Z" fill="${c}"/><circle cx="17" cy="16" r="1.700" fill="#4a3428" stroke="none"/><circle cx="27" cy="16" r="1.700" fill="#4a3428" stroke="none"/>`
}
export const isleBaitPicture=(b:IsleBait)=>'<svg data-photo="isle-bait" viewBox="0 0 44 44" aria-hidden="true" stroke="#5a3b2a" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round">'+shapes[b.shape](hex(b.color),hex(b.accent))+'</svg>'
const where=(b:IsleBait)=>b.water==='sea'?'바다에서':b.water==='fresh'?'강, 호수, 연못에서':'이 섬 물 어디서나'
const own=(b:IsleBait)=>baitFish.filter(f=>f.bait===b.id).length
type Button=(id:string,label:string,disabled?:boolean)=>string
/** The port's own baits, one card each: what it calls, what is left, buy and use. */
export function isleBaitRows(s:Settlement,id:Region,button:Button){
 return '<h3>'+names[ids.indexOf(id)]+' 전용 미끼</h3>'+baitsOf(id).map(b=>{
  const n=isleBaitCount(s,b.id),on=isleBaitOn(s,b.id)
  return '<div class="isleBait"><span class="shopLabel">'+isleBaitPicture(b)+'<span>'+b.name+' × '+n+'<br><small>'+where(b)+' · 이 미끼로만 낚이는 물고기 '+own(b)+'종</small></span></span><span class="isleBaitDo">'+
   button('isleBait-buy1-'+b.id,'1개 · '+b.price,s.miles<b.price)+button('isleBait-buy5-'+b.id,'5개 · '+b.price*5,s.miles<b.price*5)+
   (n?button('isleBait-'+(on?'off-':'on-')+b.id,on?'✓ 사용 중':'사용'):'')+'</span></div>'
 }).join('')
}
/** Runs a press on one of those buttons; true when there is something to save. */
export function isleBaitPress(s:Settlement,id:Region,code:string){
 const [,what,bait='']=code.split('-')
 return what==='on'||what==='off'?useIsleBait(s,bait,what==='on'):buyIsleBait(s,id,bait,what==='buy5'?5:1)
}
type Row=(icon:string,name:string,info:string)=>HTMLElement
type Press=(root:HTMLElement,text:string,key:string,value:string,run:()=>void,disabled?:boolean)=>void
/** The supply shop only keeps what you already bought on the islands. */
export function isleBaitShelf(home:Settlement,row:Row,button:Press,locked:boolean,done:(said:string)=>void){
 const owned=isleBaits.filter(b=>isleBaitCount(home,b.id))
 if(!owned.length){row('','섬 전용 미끼','섬마다 항구 가게에서 팔아. 그 미끼로만 낚이는 물고기가 있어!');return}
 for(const b of owned){
  const on=isleBaitOn(home,b.id),item=row(isleBaitPicture(b),b.name+' × '+isleBaitCount(home,b.id),names[ids.indexOf(b.region)]+' '+where(b).replace('이 섬 물 ',''))
  button(item,on?'사용 중':'사용','isleBait',b.id,()=>{if(useIsleBait(home,b.id,!on))done(b.name+(on?' · 넣어 뒀어.':' · 이제 써! 맞는 물에서 던질 때만 하나씩 줄어.'))},locked)
  item.querySelector('[data-isle-bait]')!.setAttribute('aria-pressed',String(on))
 }
}
