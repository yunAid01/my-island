// The panels of the view inside Notion. They only show; every change is made in /admin.
const word={good:'정상',warn:'확인',bad:'문제',unknown:'확인 못 함','':'모름'},tone=(text,level)=>el('b',{className:'state '+level},text)
const line=(name,value,level)=>row(el('span',{className:'name',title:name},name),el('span',{className:'end'},value,...level===undefined?[]:[tone(word[level],level)]))
const nothing=text=>row(el('span',{className:'soft'},text)),seconds=ms=>ms===undefined?'':(ms/1000).toFixed(1)+'초 '
const koreanDay=value=>new Date(+new Date(value)+9*3600000).toISOString().slice(0,10)
function ring(name,shown,share,level,note){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),length=Math.PI*42
 svg.setAttribute('viewBox','0 0 100 56');svg.setAttribute('aria-hidden','true')
 for(const [kind,part] of [['track',1],['tube',Math.min(Math.max(share,0),1)]]){
  if(!part)continue
  const arc=document.createElementNS(ns,'path');arc.setAttribute('d','M8 50A42 42 0 0 1 92 50');arc.setAttribute('class',kind);arc.setAttribute('stroke-dasharray',`${length*part} 200`);svg.append(arc)
 }
 return el('li',{className:level},svg,el('strong',{},shown),el('span',{},name),el('small',{title:note},note))
}
function showMeters(data,doors,now){
 const ready=data.storage==='ok',here=ready?[...new Set(data.people.filter(p=>p.online).map(p=>p.account))]:[],open=ready?data.errors.filter(isOpen):[],last=data.backups?.[0]
 const today=ready?new Set(data.people.filter(p=>[p.seen,p.saved].some(t=>t&&koreanDay(t)===koreanDay(now))).map(p=>p.account)).size:0,answering=doors.filter(d=>d.ok).length
 const denied=ready?data.events.filter(e=>['denied','admin-denied'].includes(e.kind)&&now-new Date(e.at)<864e5).length:0,backed=last?now-new Date(last.at):Infinity,none='–'
 $('meters').replaceChildren(
  ring('서버 응답',doors.length?`${answering}/${doors.length}`:none,doors.length?answering/doors.length:0,!doors.length?'':answering===doors.length?'good':'bad','사이트와 API'),
  ring('저장소 속도',data.ms===undefined?none:data.ms+'ms',(data.ms??0)/3000,data.storage==='down'?'bad':data.ms>2500?'warn':'good','2,500ms부터 느려요'),
  ring('DB 용량',ready?size(data.database):none,ready?data.database/room:0,!ready?'':data.database>room*.8?'warn':'good','500MB까지'),
  ring('지금 접속',ready?here.length+'명':none,here.length/9,ready?'good':'',here.map(a=>people[a]).join(', ')||`오늘 ${today}명 다녀감`),
  ring('확인할 오류',ready?open.length+'개':none,open.length?Math.max(.12,open.length/10):0,!ready?'':open.length?'warn':'good',`하루 입장 실패 ${denied}번`),
  ring('마지막 백업',last?ago(last.at,now):none,last?1-Math.min(1,backed/(7*864e5)):0,!ready?'':!last?'warn':'good',last?`${backupKinds[last.kind]} · ${size(last.bytes)}`:'아직 없어요'))
}
function showShip(data,doors,now){
 const check=name=>release?.checks.find(c=>c.name===name),site=doors.find(d=>d.path==='/'),vercel=!release?'':release.vercel==='success'?'good':['failure','error'].includes(release.vercel)?'bad':'warn'
 const same=!release?'':data.build&&release.sha.startsWith(data.build)?'good':'warn',known=(name,level,note)=>step(name,levelNow(release,level),note),step=(name,level,note)=>el('li',{className:level},el('i',{ariaHidden:'true'}),el('b',{},name),el('span',{},word[level]+(note?' · '+note:'')))
 const tested=check('자동 검사'),after=check('배포 뒤 운영 확인'),time=c=>c?.at?ago(c.at,now):''
 $('steps').replaceChildren(known('자동 검사',tested?.level??'',time(tested)),known('Vercel 배포',vercel,''),known('운영 확인',after?.level??'',time(after)),known('공개된 버전',same,data.build),step('사이트 열림',!site?'':site.ok?'good':'bad',seconds(site?.ms).trim()))
 $('asOf').hidden=!release?.stale;$('asOf').textContent=release?.stale?`깃허브가 대답하지 않아요 · 마지막 확인 ${ago(release.asOf,Date.now())}`:''
 $('recent').replaceChildren(...release?.recent.length?release.recent.slice(0,5).map(r=>row(el('span',{className:'name',title:r.title},outside(r.url,'#'+r.number),' '+r.title),el('span',{className:'end'},r.sha.startsWith(data.build)?el('b',{className:'live'},'운영 중'):'',ago(r.at,now)))):[nothing('깃허브에 묻지 못했어요. 잠시 뒤에 다시 물어봐요.')])
}
// Two weeks of releases, Sunday first.
function showGrass(times,now){
 const count={},today=Date.parse(koreanDay(now)),from=today-(new Date(today).getUTCDay()+14)*864e5
 for(const t of times??[])count[koreanDay(t)]=(count[koreanDay(t)]??0)+1
 $('grassBox').hidden=!times
 $('grass').replaceChildren(...[...'일월화수목금토'].map(d=>el('span',{},d)),...Array.from({length:21},(_,i)=>{
  const day=from+i*864e5,key=new Date(day).toISOString().slice(0,10),n=count[key]??0
  return day>today?el('i',{className:'later'}):el('i',{className:'l'+(n?n<5?1:n<9?2:3:0),title:`${+key.slice(5,7)}월 ${+key.slice(8)}일 배포 ${n}번`},String(n||''))
 }))
}
// What players wrote, person by person. Their words stay plain text; states change in /admin.
function showBugs(data,now){
 const left=(data.reports??[]).filter(r=>r.state!=='fixed'),fresh=left.filter(r=>r.state==='new').length
 $('bugCount').textContent=left.length?`남은 신고 ${left.length}개 · 새 신고 ${fresh}개`:''
 $('bugPeople').replaceChildren(...!data.reports?[nothing(data.storage==='ok'?'관리실 SQL을 한 번 실행하면 보여요.':'지금은 볼 수 없어요.')]:left.length?Object.keys(people).filter(a=>left.some(r=>r.account===a)).map(a=>{
  const mine=left.filter(r=>r.account===a)
  return el('li',{},el('h3',{},`${people[a]} ${mine.length}`),...mine.map(r=>el('article',{},tone(bugStates[r.state],r.state==='new'?'warn':'good'),' ',el('b',{},bugParts[r.part]??r.part),el('p',{},r.message),el('small',{},[worlds[r.world],r.place,r.device,ago(r.at,now)].filter(Boolean).join(' · ')))))
 }):[nothing('남은 버그 신고가 없어요.')])
}
function showLists(data,doors,now){
 const ready=data.storage==='ok',wait=[nothing(data.storage==='setup'?'관리실 SQL을 실행하면 보여요.':'지금은 볼 수 없어요.')],open=(data.errors??[]).filter(isOpen)
 $('doors').replaceChildren(line('저장소',seconds(data.ms),data.storage==='down'?'bad':'good'),line('실시간 연결','',data.realtime?'good':data.realtime===false?'bad':''),...doors.filter(d=>d.path!=='/').map(d=>line(d.name+' API',seconds(d.ms),d.ok?'good':'bad')))
 $('errors').replaceChildren(...!ready?wait:open.length?open.slice(0,5).map(e=>row(el('span',{className:'name',title:e.message},plainFault(e)[0]),el('span',{className:'end'},`${e.times}번 · ${ago(e.last_at,now)}`))):[nothing('확인할 오류가 없어요.')])
 const saves=(data.people??[]).filter(p=>p.saved).sort((a,b)=>new Date(b.saved)-new Date(a.saved))
 $('saved').replaceChildren(...!ready?wait:saves.length?saves.slice(0,5).map(p=>line(`${people[p.account]} · ${worlds[p.world]}`,ago(p.saved,now))):[nothing('저장이 없어요.')])
 $('backups').replaceChildren(...!ready?wait:data.backups.length?data.backups.slice(0,5).map(b=>line(backupKinds[b.kind],`${size(b.bytes)} · ${ago(b.at,now)}`)):[nothing('아직 백업이 없어요.')])
}
