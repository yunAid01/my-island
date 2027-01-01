// 오류함: everything that went wrong in one list, whether a release stumbled, the
// game broke on someone's screen or the server failed.
const faultKinds={'':'전체',ship:'배포',page:'게임 화면',server:'서버'}
let faultKind=''
const copied=async(button,text)=>{const before=button.textContent;try{await navigator.clipboard.writeText(text);button.textContent='복사했어요'}catch{button.textContent='복사하지 못했어요'}setTimeout(()=>{button.textContent=before},2000)}
// Enough for Claude to start looking without a question back.
const faultLetter=e=>[`게임 오류 ${codeOf(e)}를 고쳐 줘.`,`내용: ${e.message}`,`위치: ${e.place||'모름'}`,`버전: ${e.build||'모름'}, ${e.times}번, 처음 ${at(e.first_at)}, 마지막 ${at(e.last_at)}`,`난 곳: ${e.source==='page'?'게임 화면':'서버'} ${e.device}`.trim()].join('\n')
const shipLetter=f=>[`배포 검사가 실패했어. 고쳐 줘.`,`작업: ${f.title}`,`커밋: ${f.sha.slice(0,7)}`,...(shipJobs[f.id]??[]).map(j=>`걸린 곳: ${j.name}${j.step?' / '+j.step:''}`),f.url].join('\n')
function marks(e,now){
 const live=release?.recent[0],first=new Date(e.first_at)
 return [e.resolved_at&&isOpen(e)?['다시 났어요','bad']:undefined,!e.resolved_at&&live&&first>new Date(live.at)?[`#${live.number} 배포 뒤 처음`,'warn']:undefined,isOpen(e)&&now-new Date(e.last_at)<3600000?['한 시간 안','']:undefined].filter(Boolean)
}
// Redrawn every 20 seconds, so what was opened stays open.
const unfolded=new Set()
function folded(id,...inside){
 const box=el('details',{open:unfolded.has(id)},el('summary',{},'원래 내용'),...inside)
 box.ontoggle=()=>{if(box.open)unfolded.add(id);else unfolded.delete(id)}
 return box
}
const faultRow=(kind,when,title,tags,hint,meta,...rest)=>el('article',{className:'fault '+kind},el('p',{className:'top'},el('span',{className:'kind'},faultKinds[kind]),...tags.map(([text,tone])=>el('span',{className:'tag '+tone},text)),el('time',{},when)),el('h3',{},title),el('p',{},hint),el('p',{className:'meta'},meta),...rest)
function gameFault(e,now,resolve){
 const [title,hint]=plainFault(e),copy=el('button',{type:'button',className:'quiet',onclick:()=>copied(copy,faultLetter(e))},'Claude에게 줄 내용 복사')
 const done=isOpen(e)?el('button',{type:'button',onclick:()=>resolve(e.key,done)},'해결했어요'):undefined
 return faultRow(e.source,ago(e.last_at,now),title,marks(e,now),hint,
  [`번호 ${codeOf(e)}`,`${e.times}번`,e.account&&`마지막은 ${people[e.account]}`,e.world&&worlds[e.world],e.device!=='서버'&&e.device,`버전 ${e.build||'모름'}`].filter(Boolean).join(' · '),
  folded(e.key,el('code',{},e.message),e.place?el('code',{},e.place):undefined),el('div',{className:'acts'},copy,done))
}
function shipFault(f,now){
 const jobs=shipJobs[f.id]??[],copy=el('button',{type:'button',className:'quiet',onclick:()=>copied(copy,shipLetter(f))},'Claude에게 줄 내용 복사')
 const title=f.live?'배포한 뒤 확인에서 걸렸어요':'배포 전 검사에서 걸렸어요'
 const hint=f.solved?'다음 검사가 통과해서 해결됐어요.':f.again?'고친 것을 지금 다시 검사하고 있어요.':f.live?'운영 게임에 문제가 있을 수 있으니 먼저 확인해 주세요.':'아직 배포되지 않아서 운영 게임은 그대로예요.'
 return faultRow('ship',ago(f.at,now),title,f.solved||f.again?[]:[[f.live?'확인 필요':'배포 멈춤',f.live?'bad':'warn']],hint,`${f.title} · ${f.sha.slice(0,7)}`,
  jobs.length?el('ul',{},...jobs.map(j=>el('li',{},outside(j.url,j.name)))):undefined,el('div',{className:'acts'},el('span',{},outside(f.url,'깃허브에서 보기')),f.solved?undefined:copy))
}
function showFaults(data,now,resolve){
 const all=[...(shipRuns??[]).map(f=>({kind:'ship',open:!f.solved,at:+new Date(f.at),draw:()=>shipFault(f,now)})),
  ...(data.errors??[]).map(e=>({kind:e.source,open:isOpen(e),at:+new Date(e.last_at),draw:()=>gameFault(e,now,resolve)}))].sort((a,b)=>b.at-a.at)
 const open=all.filter(f=>f.open),mine=list=>list.filter(f=>!faultKind||f.kind===faultKind),left=mine(open),past=mine(all.filter(f=>!f.open)),before=$('errors').querySelector('#past')?.open
 $('errorKinds').replaceChildren(...Object.entries(faultKinds).map(([id,name])=>el('button',{type:'button',className:'quiet',ariaPressed:String(id===faultKind),onclick:()=>{faultKind=id;showFaults(data,now,resolve)}},`${name} ${id?open.filter(f=>f.kind===id).length:open.length}`)))
 $('errorNotice').hidden=!!data.errors&&!!shipRuns;$('errorNotice').textContent=[data.errors?'':'게임 오류는 지금 볼 수 없어요.',shipRuns?'':'배포 기록은 깃허브가 답하면 보여요.'].filter(Boolean).join(' ')
 $('errors').replaceChildren(...left.length?left.map(f=>f.draw()):data.errors||shipRuns?[empty('남은 오류가 없어요.')]:[],
  ...past.length?[el('details',{id:'past',open:!!before},el('summary',{},`지나간 오류 ${past.length}개`),...past.map(f=>f.draw()))]:[])
}
