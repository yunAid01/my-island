// What a player sees when something breaks: one small card that never takes the
// keyboard, goes away by itself and comes at most three times per visit. Only a
// stopped picture stays, because then the island has to be opened again.
const faultCard=(()=>{
 const words={
  fault:['앗, 작은 문제가 생겼어요','그대로 놀아도 괜찮아요. 이상한 점이 보이면 알려 주세요.'],
  server:['서버가 잠깐 답하지 못했어요','방금 한 일이 그대로 있는지 한 번만 확인해 주세요.'],
  picture:['화면 그리기가 끊겼어요','화면이 돌아오지 않으면 다시 열어 주세요.'],
  stopped:['화면이 멈췄어요','다시 열면 마지막으로 저장된 곳부터 이어져요.']
 }
 const look='position:fixed;inset:max(74px,calc(env(safe-area-inset-top) + 66px)) 0 auto;margin:0 auto;z-index:8000;box-sizing:border-box;width:min(370px,calc(100vw - 24px));border:0;padding:12px 16px 13px;border-radius:20px;background:#fffaea;color:#563c2c;box-shadow:0 3px #d8c096,0 6px 16px #31160e39;font-size:15px;line-height:1.4;word-break:keep-all;text-align:left'
 const press='min-height:40px;padding:4px 15px;border:0;border-radius:14px;font-size:15px;cursor:pointer;'
 let card,shown=0,last=-Infinity,leaving
 const el=(tag,style,textContent)=>{const node=Object.assign(document.createElement(tag),{textContent});node.style.cssText=style;return node}
 const close=()=>{clearTimeout(leaving);card?.remove();card=undefined}
 return kind=>{
  const now=performance.now(),stopped=kind==='stopped'
  if(!document.body||card?.dataset.kind==='stopped'||!stopped&&(shown>2||now-last<30000))return
  close();shown++;last=now
  const [title,text]=words[kind],mine=card=el('div',look,''),small=el('p','margin:5px 0 0;font-size:13px;color:#735938',''),row=el('div','display:flex;gap:8px;justify-content:flex-end;margin-top:9px','')
  card.id='faultCard';card.dataset.kind=kind;card.setAttribute('role','status')
  const button=(label,main,run)=>{const b=el('button',press+(main?'background:#25866e;color:#fffbea':'background:#f5ebd0;color:#655037'),label);b.type='button';b.onclick=run;row.append(b)}
  const box=document.getElementById('bugReport')
  // The bug box takes the number along, so a report and its fault are found together.
  if(!stopped&&box)button('알려 주기',false,()=>{box.dataset.fault=mine.dataset.code??'';close();box.click()})
  if(stopped||kind==='picture')button('다시 열기',true,()=>location.reload())
  if(!stopped)button('닫기',kind!=='picture',close)
  card.append(el('b','display:block;font-size:17px;color:#166758',title),el('p','margin:3px 0 0',text),small,row)
  document.body.append(card)
  // Above an open menu too, where the page's own order no longer counts.
  try{card.popover='manual';card.showPopover()}catch{}
  const wait=()=>{if(!stopped)leaving=setTimeout(close,12000)}
  card.onpointerenter=()=>clearTimeout(leaving);card.onpointerleave=()=>{clearTimeout(leaving);wait()}
  wait()
  return {noted(code){if(/^[0-9A-F]{4}$/.test(code)){mine.dataset.code=code;small.textContent='지원에게 자동으로 전했어요 · 오류 번호 '+code}}}
 }
})()
