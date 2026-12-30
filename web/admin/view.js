// Everything shown here goes in as text, never as markup.
const $=id=>document.getElementById(id)
const el=(tag,attrs={},...inside)=>{const node=Object.assign(document.createElement(tag),attrs);node.append(...inside.filter(v=>v!==undefined&&v!==''));return node}
const row=(...inside)=>el('li',{},...inside),end=text=>el('span',{className:'end'},text),empty=text=>el('p',{className:'empty'},text)
const isOpen=e=>!e.resolved_at||e.last_at>e.resolved_at
function showVerdict(data,doors,now){
 const {level,why}=judge(data,doors,now)
 $('verdict').className=level;$('verdictMark').textContent={good:'✓',warn:'!',bad:'✕'}[level]
 $('verdictTitle').textContent={good:'다 괜찮아요',warn:'확인할 게 있어요',bad:'문제가 있어요'}[level]
 $('verdictWhy').replaceChildren(...why.map(text=>el('li',{},text)))
}
function showTiles(data,now){
 const tile=(label,value,note)=>el('div',{className:'tile'},el('span',{},label),el('b',{},value),el('small',{},note))
 const ready=data.storage==='ok',here=ready?data.people.filter(p=>p.online):[],open=ready?data.errors.filter(isOpen):[],last=ready&&data.backups[0],unknown='아직 볼 수 없어요'
 $('tiles').replaceChildren(
  tile('지금 접속',ready?here.length+'명':'–',ready?here.map(p=>people[p.account]).join(', ')||'아무도 없어요':unknown),
  tile('안 본 오류',ready?open.length+'개':'–',open.length?ago(open[0].last_at,now)+' 마지막':ready?'깨끗해요':unknown),
  tile('저장소 속도',data.ms?(data.ms/1000).toFixed(1)+'초':'–',data.ms?'물어보고 답이 올 때까지':unknown),
  tile('마지막 백업',last?ago(last.at,now):'–',last?backupKinds[last.kind]:ready?'아직 없어요':unknown))
}
function showPeople(data,now){
 $('people').replaceChildren(...data.people?Object.keys(worlds).map(world=>{
  const members=data.people.filter(p=>p.world===world),count=members.filter(p=>p.online).length
  return el('div',{},el('h3',{},worlds[world]+(count?` · ${count}명 접속 중`:'')),el('ul',{className:'rows'},...members.map(p=>row(
   el('span',{className:'dot'+(p.online?' on':''),ariaHidden:'true'}),el('span',{},people[p.account]),
   end(p.online?['접속 중',p.device,p.since&&lasting(p.since,now)].filter(Boolean).join(' · '):p.saved?ago(p.saved,now)+' 마지막 저장':'아직 안 왔어요')))))
 }):[empty('아직 볼 수 없어요.')])
}
function showHealth(data,doors){
 const line=(name,ok,good,bad,note='')=>row(el('span',{},name),el('span',{className:'end'},note+(note?' · ':''),el('b',{className:'state '+(ok===undefined||ok===null?'':ok?'good':'bad')},ok===undefined||ok===null?'확인 중':ok?good:bad)))
 const lines=[line('저장소',data.storage!=='down','정상','응답 없음'),line('실시간 연결',data.realtime,'정상','응답 없음'),
  ...doors.map(d=>line(d.name+' 서버',d.ok,'정상','이상',d.ms?(d.ms/1000).toFixed(1)+'초':''))]
 if(data.storage==='ok')lines.push(row(el('span',{},'저장 공간'),end(`${size(data.database)} / 500MB (${Math.round(data.database/room*100)}%)`)),row(el('span',{},'네 월드 저장 크기'),end(size(data.saves))))
 lines.push(row(el('span',{},'지금 버전'),end(data.build)))
 $('health').replaceChildren(...lines)
}
function fault(e,now,resolve){
 const place=[e.source==='page'?'게임 화면':'서버',e.device!=='서버'&&e.device,e.account&&people[e.account],e.world&&worlds[e.world]].filter(Boolean).join(' · ')
 const button=isOpen(e)?el('button',{type:'button',className:'quiet',onclick:()=>resolve(e.key,button)},'확인했어요'):undefined
 return el('div',{className:'fault'},el('p',{},el('b',{},e.message)),e.place?el('code',{},e.place):undefined,
  el('div',{className:'foot'},el('p',{className:'meta'},`${place} · ${at(e.last_at)} · ${e.times}번 · 버전 ${e.build||'모름'}`),button))
}
function showErrors(data,now,resolve){
 const open=(data.errors??[]).filter(isOpen),seen=(data.errors??[]).filter(e=>!isOpen(e)),before=$('errors').querySelector('details')?.open
 $('errors').replaceChildren(...open.length?open.map(e=>fault(e,now,resolve)):[empty(data.errors?'새 오류가 없어요.':'아직 볼 수 없어요.')],
  ...seen.length?[el('details',{open:!!before},el('summary',{},`확인한 오류 ${seen.length}개`),...seen.map(e=>fault(e,now,resolve)))]:[])
}
function showBackups(data,download,choose){
 $('makeBackup').disabled=data.storage!=='ok'
 const line=b=>row(el('span',{},el('b',{},at(b.at)),el('br'),`${backupKinds[b.kind]} · ${size(b.bytes)}`),
  el('span',{className:'acts'},el('button',{type:'button',className:'quiet',onclick:event=>download(b,event.currentTarget)},'내려받기'),el('button',{type:'button',className:'quiet',onclick:()=>choose(b)},'되돌리기')))
 const all=data.backups??[],before=$('backups').querySelector('details')?.open
 $('backups').replaceChildren(...all.length?[el('ul',{className:'rows'},...all.slice(0,5).map(line))]:[empty(data.backups?'아직 백업이 없어요.':'아직 볼 수 없어요.')],
  ...all.length>5?[el('details',{open:!!before},el('summary',{},`이전 백업 ${all.length-5}개`),el('ul',{className:'rows'},...all.slice(5).map(line)))]:[])
}
function showEvents(data){
 const line=e=>row(el('span',{},eventWords[e.kind]?.(e)??e.kind),end(at(e.at))),all=data.events??[],before=$('events').querySelector('details')?.open
 $('events').replaceChildren(...all.length?[el('ul',{className:'rows'},...all.slice(0,10).map(line))]:[empty(data.events?'아직 기록이 없어요.':'아직 볼 수 없어요.')],
  ...all.length>10?[el('details',{open:!!before},el('summary',{},`이전 기록 ${all.length-10}개`),el('ul',{className:'rows'},...all.slice(10).map(line)))]:[])
}
