// The bug box, grouped by the person who wrote. Every word here is a player's: text only.
let bugWho='',bugOpen=true
const bugsNew=data=>data.reports?.filter(r=>r.state==='new').length??0
function showBugs(data,now){
 const list=data.reports
 if(!list){$('bugs').replaceChildren(el('section',{},el('h2',{},'버그 신고'),empty(data.storage==='ok'?'신고함을 쓰려면 새 관리실 SQL을 한 번 실행해야 해요.':'아직 볼 수 없어요.')));return}
 const wanted=list.filter(r=>!bugOpen||r.state!=='fixed'),names=Object.keys(people).filter(a=>wanted.some(r=>r.account===a))
 if(bugWho&&!names.includes(bugWho))bugWho=''
 const chip=(name,on,act)=>el('button',{type:'button',className:'quiet',ariaPressed:String(on),onclick:()=>{act();showBugs(latest,now)}},name)
 $('bugs').replaceChildren(el('section',{},el('div',{className:'bar'},el('h2',{},'버그 신고'),chip('고친 것도 보기',!bugOpen,()=>{bugOpen=!bugOpen})),
  el('div',{className:'chips'},chip(`모두 ${wanted.length}`,!bugWho,()=>{bugWho=''}),...names.map(a=>chip(`${people[a]} ${wanted.filter(r=>r.account===a).length}`,bugWho===a,()=>{bugWho=a}))),
  wanted.length?undefined:empty(list.length?'남은 신고가 없어요. 모두 고쳤어요.':'아직 들어온 신고가 없어요.')),
  ...names.filter(a=>!bugWho||a===bugWho).map(a=>el('section',{},el('h2',{},people[a]),...wanted.filter(r=>r.account===a).map(r=>bugRow(r,now)))))
}
function bugRow(r,now){
 const pick=el('select',{ariaLabel:'진행 상태',className:'tone-'+r.state},...Object.entries(bugStates).map(([id,name])=>new Option(name,id)))
 pick.value=r.state
 pick.onchange=async()=>{pick.disabled=true;const reply=await ask('bug-state',{id:r.id,state:pick.value}).catch(()=>null);if(!reply?.ok)$('fresh').textContent=refusal(reply?.status);await refresh()}
 return el('article',{className:'bug'},el('div',{},el('b',{},bugParts[r.part]??r.part),el('p',{},r.message),
  el('small',{},[worlds[r.world],r.place,r.device,at(r.at)+' ('+ago(r.at,now)+')',r.build&&'버전 '+r.build].filter(Boolean).join(' · '))),pick)
}
