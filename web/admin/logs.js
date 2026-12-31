// The log, newest first. New lines slide in on top while it is open.
let logged=[],paused=false,logTurn=0,newest=0
const logAsk=before=>({kinds:logGroups[$('logKind').value][1],account:$('logWho').value||null,world:$('logWorld').value||null,find:$('logFind').value.trim(),before})
$('logKind').replaceChildren(...Object.entries(logGroups).map(([id,[name]])=>new Option(name,id)))
$('logWho').replaceChildren(new Option('모든 사람',''),...Object.entries(people).map(([id,name])=>new Option(name,id)))
$('logWorld').replaceChildren(new Option('모든 월드',''),...Object.entries(worlds).map(([id,name])=>new Option(name,id)))
const clock=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})
function showLog(from){
 $('logList').replaceChildren(...logged.map(e=>{
  const [name,tone]=logTone(e.kind),device=['휴대폰','컴퓨터','태블릿'].includes(e.detail)
  return el('li',{className:from&&e.id>from?'new':''},el('time',{},clock.format(new Date(e.at))),el('b',{className:'state '+tone},name),el('div',{},(eventWords[e.kind]?.(e)??e.kind)+(device?' · '+e.detail:''),e.detail&&!device?el('small',{},e.kind==='backup'||e.kind==='restore'?'백업 #'+e.detail:e.detail):undefined))
 }))
 if(!logged.length)$('logList').replaceChildren(el('li',{},'기록이 없어요.'))
}
async function readLog(fresh=false){
 const turn=++logTurn,r=await ask('log',logAsk(null)).catch(()=>null)
 if(turn!==logTurn)return
 $('logNotice').hidden=!!r?.ok
 if(!r?.ok){$('logNotice').textContent=r?.status===501?'로그를 보려면 새 관리실 SQL을 한 번 실행해야 해요.':'지금은 로그를 볼 수 없어요. 다시 시도하고 있어요.';return}
 const rows=await r.json(),oldest=rows.at(-1)?.id??0,from=fresh?0:newest
 if(fresh)$('older').hidden=rows.length<100
 logged=fresh?rows:[...rows,...logged.filter(e=>e.id<oldest)];newest=Math.max(newest,rows[0]?.id??0);showLog(from)
}
$('older').onclick=async()=>{
 const last=logged.at(-1)?.id,turn=logTurn;if(!last)return
 const r=await ask('log',logAsk(last)).catch(()=>null);if(!r?.ok||turn!==logTurn)return
 const rows=await r.json();logged=[...logged,...rows];$('older').hidden=rows.length<100;showLog(0)
}
for(const id of ['logKind','logWho','logWorld'])$(id).onchange=()=>void readLog(true)
$('logFind').oninput=()=>{clearTimeout(typing);typing=setTimeout(()=>void readLog(true),300)}
$('pause').onclick=()=>{
 paused=!paused;$('pause').ariaPressed=String(paused);$('pause').textContent=paused?'다시 보기':'멈추기';$('live').classList.toggle('paused',paused);$('live').lastElementChild.textContent=paused?'멈췄어요':'10초마다 새로 봐요'
 if(!paused)void readLog()
}
