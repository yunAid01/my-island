import {insects,bugAway} from '../world/insects.ts'
import type {Settlement} from '../world/settlement.ts'
import {collectiblePhoto} from './collectible-photo.ts'

function icon(i:number,known:boolean){
 const hue=known?'#'+insects[i]!.color.toString(16).padStart(6,'0'):'#abbbb2'
 const wing=(s:number)=>'<g transform="translate(36 26) scale('+s+' 1)">'+(
  i===0||i===4?
   '<path fill="'+hue+'" d="M0 0Q24 -29 32 -17Q32 -6 22 1Q30 11 17 18L12 '+(i===4?24:17)+'Q1 17 0 0Z"/><path stroke-width="1" d="M2 0L26 -17M3 0L27 -6M3 1L15 15"/><circle cx="17" cy="8" r="4" fill="#ffefbf"/>':
   '<path fill="#d9f2ed" d="M0 -3Q18 -19 30 -11Q32 -4 6 -1Q31 0 31 8Q28 16 0 1Z"/>')+'</g>'
 return '<svg viewBox="0 0 72 52" stroke="#373448" fill="none" stroke-linecap="round" stroke-width="2" aria-hidden="true">'+
  wing(-1)+wing(1)+'<path d="M36 21L29 6M36 21L43 6"/><ellipse cx="36" cy="29" rx="'+(i===3?11:i===1?8:4)+'" ry="'+(i===2?20:13)+'" fill="'+hue+'"/><circle cx="36" cy="17" r="5" fill="#45384b"/>'+
  (i===1?'<path stroke-width="4" d="M29 26H43M29 33H43"/>':i===3?'<path stroke-width="4" d="M31 26H31.1M41 26H41.1M33 34H33.1M39 34H39.1"/>':'')+'</svg>'
}
export function bugLink(s:Settlement,hall:boolean,open:()=>void){
 const link=document.createElement('button')
 const n=hall?s.insects?.donated.length:s.insects?.total.filter(Boolean).length
 link.id='bugGuide'
 link.style.cssText='display:block;width:100%;padding:12px 7px;background:#dce9bd;color:#274c3b;margin:6px 0 12px;font-weight:800;box-shadow:0 2px 0 #b3c78c'
 link.textContent=(hall?'곤충관 전시':'곤충 도감')+' ('+(n??0)+'/'+insects.length+')  ›'
 link.onclick=open
 return link
}
type Actions={find:(i:number)=>void,donate:(i:number)=>void,back:()=>void}
export function bugBook(host:HTMLElement,s:Settlement,hall:boolean,actions:Actions,readOnly=false){
 const now=Date.now()
 const back=bugLink(s,hall,actions.back)
 back.textContent=hall?'‹ 수족관 전시 보기':'‹ 물고기 도감 보기'
 const note=document.createElement('p')
 note.style.cssText='margin:0 0 12px;font-size:14px;line-height:1.5;word-break:keep-all'
 note.textContent=readOnly?'여행 중에는 곤충 도감을 살펴볼 수 있어요. 채집과 기증은 본섬에서 이용하세요.':hall?'기증한 곤충은 동쪽 박물관 지붕 위에서도 만날 수 있어요.':
  '찾기를 누르면 뜰채를 들고 서식지로 걸어가요. 가까이에서 F 또는 곤충 잡기를 눌러 보세요. 3분 뒤 다시 나타나요.'
 const grid=document.createElement('section')
 grid.className='fishGrid'
 host.append(back,note,grid)
 insects.forEach((bug,i)=>{
  const total=s.insects?.total[i]??0,held=s.insects?.counts[i]??0,donated=s.insects?.donated.includes(i)
  const card=document.createElement('article')
  const known=hall?!!donated:!!total
  card.className='bugCard'+(known?' known':'')
  card.innerHTML='<small>No. 0'+(i+1)+' · '+bug.place+'</small>'+collectiblePhoto(i,icon(i,known))+
   '<strong>'+(known?bug.name:hall?'전시 준비 중':'미발견')+'</strong>'+
   '<small>'+(known?bug.note:'꽃 주위를 살펴보세요.')+'</small>'+
   '<small>누적 '+total+'마리 · 보유 '+held+'마리</small>'
  const find=document.createElement('button')
  find.textContent=bugAway(s,i,now)?'다시 찾기':'뜰채 들고 찾기'
  find.dataset.trackBug=String(i)
  find.onclick=()=>actions.find(i)
  const give=document.createElement('button')
  give.textContent=donated?'기증 완료':'박물관 기증'
  give.disabled=!!donated||!held
  give.dataset.donateBug=String(i)
  give.onclick=()=>actions.donate(i)
  if(!readOnly)card.append(find,give)
  grid.append(card)
 })
}
