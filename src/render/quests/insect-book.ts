import {newcomersReady} from '../monsters/late-rigs.ts'
import {islandNow} from '../../island-time.ts'
import {bookSize,unlocked} from '../../world/monsters/monster-book.ts'
import {menuPhoto,type MenuPhoto} from '../icons/menu-photo.ts'
import {insects,bugAway,bugSpec,bugKind} from '../../world/nature/insects.ts'
import type {Settlement} from '../../world/land/settlement.ts'

// An insect you have not met yet is only a shadow of itself.
// The original six keep their original model photographs. Newly appended
// species show an explicitly labelled family icon until the shared photo
// atlas is regenerated; their actual 3D rigs appear in the donated gallery.
const familyTile=(i:number)=>({butterfly:0,bee:1,dragonfly:2,ladybug:3,firefly:5,beetle:3,moth:4,cicada:2,grasshopper:2}[bugKind(i)])
const icon=(i:number,known:boolean)=>'<span class="bugPhoto'+(known?'':' unmet')+'"'+(bugSpec(i)?' title="곤충 유형 아이콘"':'')+'>'+menuPhoto(('bug'+(bugSpec(i)?familyTile(i):i)) as MenuPhoto)+'</span>'
export function bugLink(s:Settlement,hall:boolean,open:()=>void){
 const link=document.createElement('button')
 const n=hall?s.insects?.donated.length:s.insects?.total.filter(Boolean).length
 link.id='bugGuide'
 link.className='bookDoor'
 link.innerHTML=(hall?'곤충관 전시':'곤충 도감')+'<small>'+(n??0)+' / '+insects.length+'</small>'
 link.onclick=open
 return link
}
// Museum donations only accept insects. The field guide is available from
// both the bag and the illustrated catalogue, including during travel.
export function guideLinks(s:Settlement,hall:boolean,open:()=>void,role:number){
 const bug=bugLink(s,hall,open)
 if(hall)return [bug]
 const link=document.createElement('button')
 link.type='button'
 link.id='monsterGuide'
 link.className='bookDoor'
 link.setAttribute('aria-haspopup','dialog')
 const known=unlocked(s,role)
 link.textContent='몬스터 도감\n'+known.length+'/'+bookSize
 link.onclick=async()=>{
  if(link.hasAttribute('aria-busy'))return
  link.setAttribute('aria-busy','true')
  try{
   const [{openBestiary}]=await Promise.all([import('../bestiary/view.ts'),newcomersReady()])
   if(link.closest('dialog[open]'))openBestiary(known)
  }catch{
   link.textContent='도감 다시 열기'
  }finally{
   link.removeAttribute('aria-busy')
  }
 }
 return [bug,link]
}
type Actions={find:(i:number)=>void,donate:(i:number)=>void,back:()=>void}
export function bugBook(host:HTMLElement,s:Settlement,hall:boolean,actions:Actions,readOnly=false){
 const now=islandNow()
 const back=bugLink(s,hall,actions.back)
 back.textContent=hall?'‹ 물고기 기증 보기':'‹ 물고기 도감 보기'
 const note=document.createElement('p')
 note.style.cssText='margin:0 0 12px;font-size:14px;line-height:1.5;word-break:keep-all'
 note.textContent=readOnly?'각 섬의 곤충을 잠자리채로 찾아보세요. 기증은 본섬 곤충원에서 할 수 있어요.':hall?'기증한 곤충은 문화의 거리 꾸익 곤충원에서 자기 방을 갖고 살아요.':
  '곤충 그림을 누르면 잠자리채를 들고 찾아가요.'
 const grid=document.createElement('section')
 grid.className='fishGrid'
 host.append(back,note,grid)
 insects.forEach((bug,i)=>{
  const extra=bugSpec(i)
  const total=s.insects?.total[i]??0,held=s.insects?.counts[i]??0,donated=s.insects?.donated.includes(i)
  const card=document.createElement('article')
  const known=hall?!!donated:!!total
  card.className='bugCard'+(known?' known':'')
  card.innerHTML='<small>No. 0'+(i+1)+' · '+bug.place+'</small>'+icon(i,known)+
   '<strong>'+(known?bug.name:hall?'전시 준비 중' :'미발견')+'</strong>'+
   (known?'<small>'+bug.note+'</small>':'')+
   (extra?'<small>'+({common:'보통',uncommon:'희귀',rare:'매우 희귀'}[extra.rarity])+' · '+(extra.hours?extra.hours.join('–')+'시':'종일')+' · '+(extra.month?extra.month.join(',')+'월':'사계절')+' · '+(extra.weather?({clear:'맑음',rain:'비',snow:'눈'}[extra.weather]):'모든 날씨')+'</small>':'')+
   (total?'<small>지금까지 '+total+'마리 · 가방에 '+held+'마리</small>':'')
  const find=document.createElement('button')
  find.textContent=bugAway(s,i,now)?'다시 찾기':'잠자리채 들고 찾기'
  find.dataset.trackBug=String(i)
  find.setAttribute('aria-label',(known?bug.name:bug.place)+' '+find.textContent)
  find.onclick=()=>actions.find(i)
  const give=document.createElement('button')
  give.textContent=donated?'기증 완료':'곤충원에 기증'
  give.disabled=!!donated||!held
  give.dataset.donateBug=String(i)
  give.onclick=()=>actions.donate(i)
  card.append(find)
  if(!readOnly&&total)card.append(give)
  grid.append(card)
 })
}
