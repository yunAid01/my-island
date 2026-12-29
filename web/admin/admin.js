const ask=(op,more={})=>fetch('/api/admin',{method:'POST',cache:'no-store',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,...more}),signal:AbortSignal.timeout(30000)})
let latest,doors=[],doorsAt=0,working=false
// A closed door that answers "who are you?" is a server that works.
async function knock(){
 if(Date.now()-doorsAt<60000)return
 doorsAt=Date.now()
 doors=await Promise.all([['입장','world',undefined,200],['저장','profile','load',401],['농사','garden','read',401],['카드놀이','cards','read',401]].map(async([name,path,op,wanted])=>{
  const start=performance.now()
  try{
   const r=await fetch('/api/'+path,{cache:'no-store',signal:AbortSignal.timeout(15000),...op?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op})}:{}})
   return {name,ok:r.status===wanted,ms:Math.round(performance.now()-start)}
  }catch{return {name,ok:false}}
 }))
}
function draw(){
 const now=latest.now?+new Date(latest.now):Date.now()
 showVerdict(latest,doors,now);showTiles(latest,now);showPeople(latest,now);showHealth(latest,doors);showErrors(latest,now,resolve);showBackups(latest,download,choose);showEvents(latest)
}
function gate(open){$('gate').hidden=!open;$('board').hidden=$('leave').hidden=open;if(open)$('fresh').textContent=''}
async function refresh(){
 if(working)return
 working=true
 try{
  const [r]=await Promise.all([ask('overview'),knock()])
  if(r.status===401)return gate(true)
  if(!r.ok)throw Error()
  latest=await r.json();gate(false);draw();$('fresh').textContent=at(Date.now())+' 확인'
 }catch{
  if(latest){latest={...latest,storage:'down'};draw()}
  $('fresh').textContent='관리실 서버에 닿지 못했어요. 다시 시도하고 있어요.'
 }finally{working=false}
}
async function resolve(key,button){button.disabled=true;await ask('resolve',{key}).catch(()=>{});await refresh()}
async function download(backup,button){
 button.disabled=true;$('backupNote').textContent='파일을 모으고 있어요…'
 try{
  const docs=[]
  for(let after='';after!==null;){
   const r=await ask('download',{backup:backup.id,after});if(!r.ok)throw Error()
   const part=await r.json();docs.push(...part.docs);after=part.next
  }
  const url=URL.createObjectURL(new Blob([JSON.stringify({game:'죽전의 숲',backup:backup.id,at:backup.at,docs})],{type:'application/json'}))
  el('a',{href:url,download:`kkuik-backup-${backup.day}-${backup.id}.json`}).click();setTimeout(()=>URL.revokeObjectURL(url),60000)
  $('backupNote').textContent='내려받았어요. 모두의 저장이 들어 있으니 다른 사람에게 보내지 마세요. 편지 내용은 빠져 있어요.'
 }catch{$('backupNote').textContent='내려받지 못했어요. 잠시 후 다시 눌러 주세요.'}
 button.disabled=false
}
let chosen
const words=()=>worlds[$('restoreWorld').value]+($('restoreWho').value?' '+people[$('restoreWho').value]:'')
function wordsChanged(){$('restoreWords').textContent=words();$('restoreGo').disabled=$('restorePhrase').value.trim()!==words()}
function members(){
 const list=latest.people.filter(p=>p.world===$('restoreWorld').value)
 $('restoreWho').replaceChildren(...list.map(p=>new Option(people[p.account],p.account)),new Option('월드 전체 (모두)',''));wordsChanged()
}
function choose(backup){
 chosen=backup;$('restoreFrom').textContent=at(backup.at)+' · '+backupKinds[backup.kind];$('restorePhrase').value=$('restoreNote').textContent=''
 $('restoreWorld').replaceChildren(...Object.entries(worlds).map(([id,name])=>new Option(name,id)));members();$('restore').showModal()
}
$('restoreWorld').onchange=members;$('restoreWho').onchange=$('restorePhrase').oninput=wordsChanged;$('restoreCancel').onclick=()=>$('restore').close()
$('restore').querySelector('form').onsubmit=async event=>{
 event.preventDefault();if($('restoreGo').disabled)return
 const account=$('restoreWho').value;$('restoreGo').disabled=true;$('restoreNote').textContent='되돌리고 있어요…'
 try{
  const r=await ask('restore',{backup:chosen.id,world:$('restoreWorld').value,phrase:words(),...account?{account}:{}})
  if(r.ok){$('restore').close();$('backupNote').textContent=words()+' 되돌리기를 마쳤어요. 다시 들어오면 보여요.';return await refresh()}
  $('restoreNote').textContent={404:'이 백업에는 고른 사람의 저장이 없어요.',422:'이 백업은 지금 게임에서 열 수 없는 모습이라 되돌리지 않았어요.'}[r.status]??'되돌리지 못했어요. 목록을 새로 보고 다시 해 주세요.'
 }catch{$('restoreNote').textContent='답을 받지 못했어요. 최근 기록에서 됐는지 먼저 확인해 주세요.'}
}
$('makeBackup').onclick=async()=>{
 $('makeBackup').disabled=true;$('backupNote').textContent='백업하고 있어요…'
 const ok=await ask('backup').then(r=>r.ok,()=>false);$('backupNote').textContent=ok?'백업했어요.':'백업하지 못했어요. 잠시 후 다시 눌러 주세요.';await refresh()
}
$('gate').onsubmit=async event=>{
 event.preventDefault();const button=$('gate').querySelector('button');button.disabled=true;$('gateNote').textContent=''
 try{
  const r=await ask('login',{login:$('login').value,password:$('secret').value})
  if(r.ok){$('secret').value='';await refresh()}
  else $('gateNote').textContent={401:'이름이나 암호가 맞지 않아요.',429:'잘못된 시도가 많았어요. 10분 뒤에 다시 해 주세요.'}[r.status]??'지금은 확인할 수 없어요. 저장소가 멈췄을 수 있어요.'
 }catch{$('gateNote').textContent='연결을 확인하고 다시 시도해 주세요.'}
 button.disabled=false
}
$('leave').onclick=async()=>{await ask('logout').catch(()=>{});latest=undefined;gate(true)}
setInterval(()=>{if(!document.hidden&&!$('board').hidden&&!$('restore').open)void refresh()},20000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('board').hidden)void refresh()})
void refresh()
