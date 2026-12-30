import {whaleCatalog,validWhaleSightings,type WhaleKey} from '../../world/nature/whale-sightings.js'
import {ids,names} from '../../world/land/terrain.ts'
type Sightings={whaleSightings?:WhaleKey[]}
export function whaleIndex(home:Sightings,books:HTMLButtonElement[]){
 const index=document.createElement('div'),link=document.createElement('button')
 index.className='guideIndex';link.id='whaleGuide';link.className='bookDoor'
 link.setAttribute('aria-haspopup','dialog')
 link.innerHTML='고래 수첩<small>'+(home.whaleSightings?.length??0)+' / '+whaleCatalog.length+'</small>'
 link.onclick=()=>showWhaleCollection(home)
 index.append(link,...books)
 return index
}

export function showWhaleCollection(home:Sightings){
 const old=document.getElementById('whaleCollection');if(old?.hasAttribute('open'))return false;old?.remove()
 const seen=validWhaleSightings(home.whaleSightings)?home.whaleSightings:[]
 const panel=document.createElement('dialog');panel.id='whaleCollection';panel.setAttribute('aria-labelledby','whaleCollectionTitle')
 panel.style.cssText='width:min(94vw,560px);max-height:90dvh;padding:18px 24px 24px;overflow:auto'
 const title=document.createElement('h2');title.id='whaleCollectionTitle';title.tabIndex=-1;title.textContent='고래 관찰 수첩'
 const info=document.createElement('p');info.textContent=`${seen.length}/${whaleCatalog.length}종 관찰`;info.style.cssText='font-size:14px;margin:0 0 14px;line-height:1.45;'
 const bar=document.createElement('div');bar.className='islandPageTitle';bar.append(title);panel.append(bar,info)
 const rows=document.createElement('div');rows.style.cssText='display:grid;gap:8px;'
 for(const s of whaleCatalog){
  const known=seen.includes(s.key),row=document.createElement('article'),head=document.createElement('b'),desc=document.createElement('p')
  row.style.cssText='border-top:2px dotted #dfcfa5;padding:12px 4px;'
  head.textContent=`${known?s.name:'미발견'} · ${names[ids.indexOf(s.region)]}`
  desc.style.cssText='margin:5px 0 0;font-size:13px;line-height:1.45;';desc.textContent=known?`${s.kind} · ${s.description}`:'만나는 곳　'+(s.water==='sky'||s.water==='starlight'?'상상의 하늘바다에서':'물에서 조용히 관찰')
  row.append(head,desc);rows.append(row)
 }
 const close=document.createElement('button');close.textContent='×';close.setAttribute('aria-label','수첩 덮기');bar.append(close)
 close.addEventListener('click',()=>panel.close());panel.addEventListener('close',()=>panel.remove(),{once:true})
 panel.addEventListener('keydown',event=>event.stopPropagation())
 panel.append(rows);document.body.append(panel);panel.showModal();title.focus({preventScroll:true});panel.scrollTop=0;return true
}
