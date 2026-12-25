import {whaleCatalog,validWhaleSightings,type WhaleKey} from '../world/whale-sightings.js'
import {ids,names} from '../world/terrain.ts'
export function showWhaleCollection(home:{whaleSightings?:WhaleKey[]}){
 const old=document.getElementById('whaleCollection');if(old?.hasAttribute('open'))return false;old?.remove()
 const seen=validWhaleSightings(home.whaleSightings)?home.whaleSightings:[]
 const panel=document.createElement('dialog');panel.id='whaleCollection';panel.setAttribute('aria-labelledby','whaleCollectionTitle')
 panel.style.cssText='box-sizing:border-box;width:min(92vw,560px);max-height:85dvh;border:3px solid #9fc7bf;border-radius:24px;padding:16px;color:#285c59;background:#fff7df;box-shadow:0 6px #638f89;overflow:auto;z-index:120;'
 const title=document.createElement('h2');title.id='whaleCollectionTitle';title.tabIndex=-1;title.textContent='고래 관찰 수첩';title.style.cssText='margin:0 0 8px;font-size:clamp(21px,5vw,27px);'
 const info=document.createElement('p');info.textContent=`${seen.length}/${whaleCatalog.length}종 관찰 · 잡거나 판매하지 않고, 조용히 만난 기억을 기록해요.`;info.style.cssText='font-size:14px;margin:0 0 14px;line-height:1.45;'
 panel.append(title,info)
 const rows=document.createElement('div');rows.style.cssText='display:grid;gap:8px;'
 for(const s of whaleCatalog){
  const known=seen.includes(s.key),row=document.createElement('article'),head=document.createElement('b'),desc=document.createElement('p')
  row.style.cssText='border:1.5px solid #c7d9cd;border-radius:13px;background:#fffdf0;padding:10px 12px;'
  head.textContent=`${known?s.name:'아직 만나지 못한 친구'} · ${names[ids.indexOf(s.region)]}`
  desc.style.cssText='margin:5px 0 0;font-size:13px;line-height:1.45;';desc.textContent=known?`${s.kind} · ${s.description}`:'기록 없음 · '+(s.water==='sky'||s.water==='starlight'?'상상의 하늘바다에서':'물에서 조용히 관찰')
  row.append(head,desc);rows.append(row)
 }
 const close=document.createElement('button');close.textContent='수첩 덮기';close.type='button';close.style.cssText='display:block;margin:16px auto 0;min-height:44px;padding:8px 24px;border:0;border-radius:13px;box-shadow:0 3px 0 #1b5a55;background:#287c75;color:#fff;font-weight:bold;cursor:pointer;'
 close.addEventListener('click',()=>panel.close());panel.addEventListener('close',()=>panel.remove(),{once:true})
 panel.addEventListener('keydown',event=>event.stopPropagation())
 panel.append(rows,close);document.body.append(panel);panel.showModal();title.focus({preventScroll:true});panel.scrollTop=0;return true
}
