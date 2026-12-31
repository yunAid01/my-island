import {menuPhoto,photoAt,photoFill} from '../icons/menu-photo.ts'

const pages={toys:'놀잇감',friends:'친구랑',outings:'나들이'}
type Page=keyof typeof pages

export function playPages(menu:HTMLDialogElement){
 menu.setAttribute('aria-labelledby','playTitle')
 menu.innerHTML=`<style>${style}</style>
 <div class="islandPageTitle"><h2 id="playTitle">${menuPhoto('play')}뭐 하고 놀까?</h2>
 <button aria-label="닫기">×</button></div>
 <nav aria-label="놀이 고르기"></nav>
 <section class="toys" aria-label="놀잇감"></section>
 <section class="friends" aria-label="친구랑"></section>
 <section class="outings" aria-label="나들이"></section>`
 menu.querySelector('button')!.onclick=()=>menu.close()
 const groups=(Object.keys(pages) as Page[]).map(id=>{
  const section=menu.querySelector<HTMLElement>('.'+id)!
  const tab=document.createElement('button')
  tab.dataset.playPage=id
  tab.textContent=pages[id]
  tab.onclick=()=>show(id)
  menu.querySelector('nav')!.append(tab)
  return {section,tab,id}
 })
 function show(page:Page){
  for(const {section,tab,id} of groups){
   section.hidden=id!==page
   tab.setAttribute('aria-current',String(id===page))
   if(id==='outings')tab.hidden=!Array.from(section.children).some(b=>!(b as HTMLElement).hidden)
  }
 }
 return show
}

export function cameraTile(menu:HTMLDialogElement,run:()=>void){
 const b=document.createElement('button');b.id='setCamera';b.innerHTML=menuPhoto('graphicsQuality')+'카메라';b.onclick=run
 menu.querySelector('.toys')!.append(b)
}

const style=`
#playMenu#playMenu{width:min(432px,94vw);max-height:90dvh;padding:16px 23px 26px;overscroll-behavior:contain}
#playMenu nav{display:flex;gap:7px;margin-bottom:12px;padding-bottom:5px;border-bottom:2px dotted #ebdec0}
#playMenu nav button{flex:1;min-height:44px;background:none;box-shadow:none;padding:0 4px;color:#816246;font-size:16px}
#playMenu nav button:is([aria-current=true],:hover,:focus-visible){background:var(--brush);color:#165d50}
#playMenu section{display:flex;flex-wrap:wrap;justify-content:center;gap:12px 0;min-height:188px;align-content:center}
#playMenu#playMenu section button:nth-child(n){display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;width:33.33%;padding:6px 0 10px;min-height:88px;font-size:16px;line-height:1.2;word-break:keep-all;letter-spacing:-.015em;background:none;border:0;box-shadow:none;color:#5f4636}
#playMenu section svg,#playMenu :is(#hideInvite,#emoteEntry):before{width:52px;height:52px;filter:drop-shadow(0 2px 0 #a2713b24)}
#playMenu :is(#hideInvite,#emoteEntry):before{content:'';${photoFill};--at:${photoAt('zoom')}}
#playMenu #emoteEntry:before{--at:${photoAt('face')}}
#playMenu .duet{order:-1}
#playMenu#playMenu section button:nth-child(n):is(:hover,:focus-visible,:active){background:var(--brush);outline-color:#21836f}
@media(max-width:395px){#playMenu#playMenu{padding:13px 15px 22px}#playMenu#playMenu section button:nth-child(n){font-size:15px}}
@media(max-height:440px){
 #playMenu#playMenu{width:min(510px,94vw);padding-block:10px 14px}
 #playMenu nav{margin-bottom:4px}
 #playMenu section{min-height:126px;gap:3px 0}
 #playMenu#playMenu section button:nth-child(n){flex-direction:row;gap:4px;min-height:60px;font-size:14px}
 #playMenu section svg,#playMenu :is(#hideInvite,#emoteEntry):before{width:34px;height:34px}
}
`
