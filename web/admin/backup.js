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
