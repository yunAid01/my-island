// The row under the dials: a glance at every other page, each card opening its own.
function showCards(data,now,go){
 const ready=data.storage==='ok',none=text=>[row(el('span',{className:'meta'},text))],wait=()=>none('아직 볼 수 없어요')
 const card=(tab,title,rows)=>el('section',{className:'card '+tab},el('h2',{},el('button',{type:'button',onclick:()=>go(tab)},title,el('span',{ariaHidden:'true'},' ›'))),el('ul',{className:'rows'},...rows))
 const line=(name,value,tone)=>row(el('span',{title:name},name),el('span',{className:'end'},tone===undefined?value:el('b',{className:'state '+tone},value)))
 const open=ready?data.errors.filter(isOpen):[],saves=ready?data.people.filter(p=>p.saved).sort((a,b)=>new Date(b.saved)-new Date(a.saved)):[],last=data.backups?.[0],word={good:'정상',warn:'진행 중',bad:'문제'}
 const shipped=!release?undefined:levelNow(release,release.vercel==='success'?'good':['failure','error'].includes(release.vercel)?'bad':'warn')
 $('cards').replaceChildren(
  card('server','배포·서버',[line('Vercel 배포',word[shipped]??'확인 못 함',shipped??''),...release?release.checks.map(c=>{const level=levelNow(release,c.level);return line(c.name,word[level]??'확인 못 함',level)}):[],line('저장소',data.storage==='down'?'응답 없음':'정상',data.storage==='down'?'bad':'good')].slice(0,4)),
  card('logs','로그',!ready?wait():data.events.length?data.events.slice(0,4).map(e=>line(eventWords[e.kind]?.(e)??e.kind,ago(e.at,now))):none('기록이 없어요')),
  card('faults','오류',!ready?wait():open.length?[...open.slice(0,3).map(e=>line(e.message,ago(e.last_at,now))),...open.length>3?[line(`그 밖에 ${open.length-3}개`,'')]:[]]:none('확인할 오류가 없어요')),
  card('data','데이터베이스',!ready?wait():saves.length?saves.slice(0,4).map(p=>line(`${people[p.account]} · ${worlds[p.world]}`,ago(p.saved,now))):none('저장이 없어요')),
  card('backup','백업',!ready?wait():last?[line('마지막 백업',ago(last.at,now)),line('종류',backupKinds[last.kind]),line('모아 둔 백업',data.backups.length+'개'),line('크기',size(last.bytes))]:none('아직 백업이 없어요')))
}
