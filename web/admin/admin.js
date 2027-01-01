const ask=(op,more={})=>fetch('/api/admin',{method:'POST',cache:'no-store',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,...more}),signal:AbortSignal.timeout(30000)})
let latest,doors=[],doorsAt=0,working=false,tab='dash'
// A closed door that answers "who are you?" is a server that works.
async function knock(){
 if(Date.now()-doorsAt<60000)return
 doorsAt=Date.now()
 doors=await Promise.all([['게임 사이트','/','HEAD',undefined,200],['입장','/api/world','GET',undefined,200],['저장','/api/profile','POST','load',401],['농사','/api/garden','POST','read',401],['카드놀이','/api/cards','POST','read',401]].map(async([name,path,method,op,wanted])=>{
  const start=performance.now()
  try{
   const r=await fetch(path,{method,cache:'no-store',signal:AbortSignal.timeout(15000),...op?{headers:{'Content-Type':'application/json'},body:JSON.stringify({op})}:{}})
   return {name,path,ok:r.status===wanted,ms:Math.round(performance.now()-start)}
  }catch{return {name,path,ok:false}}
 }))
}
function draw(){
 const now=latest.now?+new Date(latest.now):Date.now()
 showCockpit(latest,doors,now);showCards(latest,now,go);showPeople(latest,now,kick);showHealth(latest,doors);showFaults(latest,now,resolve);showBackups(latest,download,choose);showBugs(latest,now)
}
function gate(open){$('gate').hidden=!open;$('board').hidden=$('leave').hidden=$('tabs').hidden=open;if(open)$('fresh').textContent=''}
async function refresh(){
 if(working)return
 working=true
 try{
  const [r]=await Promise.all([ask('overview'),knock(),lookRelease(),lookShipFaults()])
  if(r.status===401)return gate(true)
  if(!r.ok)throw Error()
  const first=!latest
  latest=await r.json();gate(false);draw();$('fresh').textContent=at(Date.now())+' 확인'
  if(first)go(location.hash.slice(1))
 }catch{
  if(latest){latest={...latest,storage:'down'};draw()}
  $('fresh').textContent='관리실 서버에 닿지 못했어요. 다시 시도하고 있어요.'
 }finally{working=false}
}
// Each screen has its own address, so it can be bookmarked or linked.
function go(name){
 tab=['dash','server','faults','bugs','data','logs','backup'].includes(name)?name:'dash'
 for(const panel of document.querySelectorAll('.panel'))panel.hidden=panel.id!==tab
 for(const button of $('tabs').children)if(button.dataset.tab===tab)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current')
 if(location.hash.slice(1)!==tab)history.replaceState(null,'','#'+tab)
 scrollTo(0,0)
 if(tab==='data')void openData()
 if(tab==='logs')void readLog(true)
}
for(const button of $('tabs').children)button.onclick=()=>go(button.dataset.tab)
addEventListener('hashchange',()=>{if(latest)go(location.hash.slice(1))})
async function resolve(key,button){button.disabled=true;await ask('resolve',{key}).catch(()=>{});await refresh()}
// Every change that matters is asked once more; the heavy ones in words.
let agreed
function sure({title,text,list=[],phrase,go:label,danger,act}){
 $('sureTitle').textContent=title;$('sureText').textContent=text;$('sureList').replaceChildren(...list.map(t=>el('li',{},t)));$('sureNote').textContent=$('surePhrase').value=''
 $('sureAsk').hidden=!phrase;$('sureWords').textContent=phrase??'';$('sureGo').textContent=label;$('sureGo').className=danger?'danger':'';$('sureGo').disabled=!!phrase
 $('surePhrase').oninput=()=>{$('sureGo').disabled=!!phrase&&$('surePhrase').value.trim()!==phrase}
 agreed=async()=>{const trouble=await act(phrase);if(trouble)$('sureNote').textContent=trouble;else $('sure').close()};$('sure').showModal()
}
$('sureCancel').onclick=()=>$('sure').close()
$('sure').querySelector('form').onsubmit=async event=>{
 event.preventDefault();if($('sureGo').disabled)return
 $('sureGo').disabled=true;$('sureNote').textContent='하고 있어요…'
 try{await agreed()}catch{$('sureNote').textContent='답을 받지 못했어요. 로그에서 됐는지 먼저 확인해 주세요.'}
 $('sureGo').disabled=false
}
const refusal=code=>({401:'다시 로그인해 주세요.',404:'그사이 없어졌어요. 새로 열어 주세요.',409:'그사이 게임에서 저장이 바뀌었어요. 새로 열어서 다시 고쳐 주세요.',422:'게임이 열 수 없는 값이라 저장하지 않았어요.',501:'관리실 SQL을 새로 실행해야 쓸 수 있어요.'}[code]??'하지 못했어요. 잠시 후 다시 해 주세요.')
const kick=account=>sure({title:`${people[account]} 님 접속 끊기`,text:'열려 있는 게임이 끝나요. 마지막 저장은 그대로 남고, 바로 다시 들어올 수 있어요.',go:'접속 끊기',act:async()=>{const r=await ask('kick',{account});if(!r.ok)return refusal(r.status);await refresh()}})
$('gate').onsubmit=async event=>{
 event.preventDefault();const button=$('gate').querySelector('button');button.disabled=true;$('gateNote').textContent=''
 try{
  const r=await ask('login',{login:$('login').value,password:$('secret').value})
  if(r.ok){$('secret').value='';await refresh()}
  else $('gateNote').textContent={401:'이름이나 암호가 맞지 않아요.',429:'잘못된 시도가 많았어요. 10분 뒤에 다시 해 주세요.'}[r.status]??'지금은 확인할 수 없어요. 저장소가 멈췄을 수 있어요.'
 }catch{$('gateNote').textContent='연결을 확인하고 다시 시도해 주세요.'}
 button.disabled=false
}
$('leave').onclick=async()=>{await ask('logout').catch(()=>{});latest=undefined;clearData();gate(true)}
const watching=()=>!document.hidden&&!$('board').hidden&&!$('restore').open&&!$('sure').open
setInterval(()=>{if(watching())void refresh()},20000)
setInterval(()=>{if(watching()&&tab==='logs'&&!paused)void readLog()},10000)
document.addEventListener('visibilitychange',()=>{if(watching()){void refresh();if(tab==='logs'&&!paused)void readLog()}})
void refresh()
