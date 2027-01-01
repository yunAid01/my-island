const ask=(op,more={})=>fetch('/api/admin',{method:'POST',cache:'no-store',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,view:true,...more}),signal:AbortSignal.timeout(30000)})
const clock=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})
// Notion holds one address per board. The PR board shows only what GitHub already
// shows to everyone, so it opens without a sign-in and asks the admin server nothing.
const prBoard=new URLSearchParams(location.search).get('board')==='pr'
document.body.classList.toggle('pr',prBoard)
let latest,doors=[],doorsAt=0,working=false,merged,mergedAt=0,shelf='docs',kind='',turn=0,typing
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
async function lookGrass(){
 if(Date.now()-mergedAt<3600000)return
 mergedAt=Date.now()
 try{const r=await fetch(repo+'pulls?state=closed&base=main&sort=updated&direction=desc&per_page=100',{signal:AbortSignal.timeout(15000)});if(r.ok)merged=(await r.json()).map(p=>p.merged_at).filter(Boolean)}catch{}
}
function gate(open){$('gate').hidden=!open;$('board').hidden=open}
function draw(){
 const now=latest.now?+new Date(latest.now):Date.now(),{level,why}=judge(latest,doors,now,release),live=release?.recent.find(r=>r.sha.startsWith(latest.build))
 $('verdict').textContent={good:'정상 운영 중',warn:'확인할 게 있어요',bad:'문제가 있어요'}[level];$('state').className=level
 $('version').textContent=[live&&`#${live.number} ${live.title}`,live?at(live.at)+' 배포':'버전 '+latest.build].filter(Boolean).join(' · ')
 $('why').replaceChildren(...why.map(text=>el('li',{},text)))
 showShip(latest,doors,now);showGrass(merged,now)
 if(prBoard){showWorkMeters(now);showPulls(latest,now);return}
 showMeters(latest,doors,now);showBugs(latest,now);showLists(latest,doors,now)
}
async function refreshPulls(){
 if(working)return
 working=true
 try{
  const [page]=await Promise.all([fetch('/',{cache:'no-store',signal:AbortSignal.timeout(15000)}).then(r=>r.ok?r.text():'').catch(()=>''),knock(),lookRelease(),lookGrass(),lookWork()])
  latest={build:/build:'([\w-]{1,12})'/.exec(page)?.[1]??latest?.build??''}
  draw();gate(false);$('fresh').textContent=at(Date.now())+' 확인 · 1분마다 새로 봐요'
 }finally{working=false}
}
async function refresh(){
 if(working)return
 working=true
 try{
  const r=await ask('overview')
  if(r.status===401)return gate(true)
  if(!r.ok)throw Error()
  const first=!latest;latest=await r.json()
  await Promise.all([knock(),lookRelease(),lookGrass()])
  draw();gate(false);$('fresh').textContent=at(Date.now())+' 확인 · 20초마다 새로 봐요'
  if(first){void readLog();void openTables()}
 }catch{
  if(latest){latest={...latest,storage:'down'};draw()}else gate(true)
  $('fresh').textContent=$('gateNote').textContent='관리실 서버에 닿지 못했어요. 다시 시도하고 있어요.'
 }finally{working=false}
}
async function readLog(){
 const now=++turn,wanted=logGroups[kind][1],r=await ask('log',{kinds:wanted}).catch(()=>null)
 if(now!==turn)return
 // Before the newer SQL is run, the last lines of the overview stand in.
 const rows=r?.ok?await r.json():(latest?.events??[]).filter(e=>!wanted.length||wanted.includes(e.kind))
 $('lines').replaceChildren(...rows.length?rows.slice(0,60).map(e=>{const [name,level]=logTone(e.kind);return el('li',{},el('time',{},clock.format(new Date(e.at))),tone(name,level),el('span',{title:e.detail??''},(eventWords[e.kind]?.(e)??e.kind)+(e.detail?' · '+(['backup','restore'].includes(e.kind)?'백업 #':'')+e.detail:'')))}):[nothing('기록이 없어요.')])
}
$('kinds').replaceChildren(...Object.entries(logGroups).map(([id,[name]])=>{const button=el('button',{type:'button',ariaPressed:String(id===kind),onclick:()=>{kind=id;for(const b of $('kinds').children)b.ariaPressed=String(b===button);void readLog()}},name.replace('모든 기록','전체'));return button}))
async function openTables(){
 const r=await ask('tables').catch(()=>null);$('dataNote').hidden=!!r?.ok
 if(!r?.ok){$('dataNote').textContent=r?.status===501?'표를 보려면 관리실 SQL을 한 번 실행해야 해요.':'지금은 표를 볼 수 없어요. 다시 시도하고 있어요.';return}
 const order=Object.keys(shelfWords),list=(await r.json()).sort((a,b)=>order.indexOf(a.name)-order.indexOf(b.name))
 $('tables').replaceChildren(...list.map(t=>{const button=el('button',{type:'button',title:shelfWords[t.name][1],ariaPressed:String(t.name===shelf),onclick:()=>{shelf=t.name;$('find').value='';for(const b of $('tables').querySelectorAll('button'))b.ariaPressed=String(b===button);void readRows()}},el('span',{},shelfWords[t.name][0]),el('small',{},`${t.rows.toLocaleString()}줄 · ${size(t.bytes)}`));return el('li',{},button)}))
 await readRows()
}
async function readRows(){
 const name=shelf,word=$('find').value.trim(),known=Object.entries({...people,...worlds}).find(([,label])=>word.length>1&&label.startsWith(word))?.[0],r=await ask('rows',{table:name,find:known??word}).catch(()=>null)
 if(name!==shelf||word!==$('find').value.trim()||!r?.ok)return
 const {rows}=await r.json(),columns=columnsOf(rows),kindOf=k=>numeric.includes(k)?'num':['message','detail'].includes(k)?'long':''
 $('table').replaceChildren(el('thead',{},el('tr',{},...columns.map(k=>el('th',{className:kindOf(k)},columnWords[k]??k)))),el('tbody',{},...rows.length?rows.map(x=>el('tr',{},...columns.map(k=>el('td',{className:kindOf(k)},cellText(name,k,x[k]))))):[el('tr',{},el('td',{className:'soft'},'찾은 게 없어요'))]))
}
$('find').oninput=()=>{clearTimeout(typing);typing=setTimeout(()=>void readRows(),300)}
$('gate').onsubmit=async event=>{
 event.preventDefault();const button=$('gate').querySelector('button');button.disabled=true;$('gateNote').textContent=''
 try{
  const r=await ask('login',{login:$('login').value,password:$('secret').value})
  if(r.ok){
   $('secret').value='';await refresh()
   if(!latest)$('gateNote').textContent='이 브라우저가 노션 안의 로그인을 막고 있어요. 관리실을 새 창에서 열어 주세요.'
  }else $('gateNote').textContent={401:'이름이나 암호가 맞지 않아요.',429:'잘못된 시도가 많았어요. 10분 뒤에 다시 해 주세요.'}[r.status]??'지금은 확인할 수 없어요. 잠시 후 다시 해 주세요.'
 }catch{$('gateNote').textContent='연결을 확인하고 다시 시도해 주세요.'}
 button.disabled=false
}
$('leave').onclick=async()=>{await ask('logout').catch(()=>{});latest=undefined;for(const id of ['lines','table','tables'])$(id).replaceChildren();gate(true)}
$('pullViews').replaceChildren(...Object.entries(pullViews).map(([id,name])=>{const button=el('button',{type:'button',ariaPressed:String(id===pullView),onclick:()=>{pullView=id;for(const b of $('pullViews').children)b.ariaPressed=String(b===button);if(latest)draw()}},name);return button}))
const watching=()=>!document.hidden&&!!latest
if(prBoard){
 setInterval(()=>{if(watching())void refreshPulls()},60000)
 document.addEventListener('visibilitychange',()=>{if(watching())void refreshPulls()})
 void refreshPulls()
}else{
 setInterval(()=>{if(watching())void refresh()},20000)
 setInterval(()=>{if(watching())void readLog()},10000)
 setInterval(()=>{if(watching())void openTables()},60000)
 document.addEventListener('visibilitychange',()=>{if(watching()){void refresh();void readLog()}})
 void refresh()
}
