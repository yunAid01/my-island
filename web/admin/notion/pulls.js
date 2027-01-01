// The second board of the view inside Notion (/admin/notion?board=pr): pull requests,
// checks and the work since the last release, from the public record on GitHub.
const workBranch='art/blender-detail',pullViews={'':'전체',open:'열림',merged:'병합'}
let work,workAt=0,pullView=''
const runLevel=r=>!r?'':r.status!=='completed'?'warn':r.conclusion==='success'?'good':r.conclusion==='cancelled'?'':'bad'
const runWord=r=>!r?'':r.status!=='completed'?'검사 중':({success:'성공',cancelled:'취소'}[r.conclusion]??'실패')
const runName=r=>r.event==='pull_request'?'PR 검사':r.branch==='main'?'배포 뒤 확인':'작업 검사'
// A merge is named after its pull request, not after the branches.
const merging=(title,pulls)=>{const n=/^Merge pull request #(\d+)/.exec(title)?.[1],p=n&&pulls.find(p=>p.number===+n);return p?`#${n} ${p.title}`:title}
const mark=(text,level)=>el('b',{className:'pill '+(level||'off')},text)
const minutes=ms=>ms<6e4?Math.round(ms/1000)+'초':Math.round(ms/6e4)+'분'
// GitHub answers 60 questions an hour without a key. One turn asks six, so at most
// nine turns an hour leave room for the merge calendar.
function lookBoard(now=Date.now()){
 const busy=!work||work.stale||work.pulls.some(p=>p.state==='open')||work.runs.some(r=>r.status!=='completed')
 const wait=busy||release?.vercel!=='success'?420000:600000
 return Promise.all([lookRelease(now,wait),lookWork(now,wait)])
}
const released=p=>p.state==='merged'&&p.base==='main'
async function lookWork(now,wait){
 if(now-workAt<wait)return
 workAt=now
 const get=async path=>{const r=await fetch(repo+path,{signal:AbortSignal.timeout(8000),headers:{Accept:'application/vnd.github+json'}});if(!r.ok)throw Error();return r.json()}
 try{
  // What main does not hold yet: a work pushed before a release may still wait for the next one.
  const [pulls,{workflow_runs:runs},{commits}]=await Promise.all([get('pulls?state=all&sort=created&direction=desc&per_page=40'),get('actions/runs?per_page=30'),get('compare/main...'+workBranch)])
  const last=pulls.filter(p=>p.base.ref==='main').map(p=>p.merged_at).filter(Boolean).sort().at(-1)
  work={asOf:now,last,pulls:pulls.map(p=>({number:p.number,title:p.title,url:p.html_url,head:p.head.sha,base:p.base.ref,sha:p.merge_commit_sha,at:p.merged_at??p.closed_at??p.created_at,state:p.merged_at?'merged':p.state})),
   runs:runs.map(r=>({status:r.status,conclusion:r.conclusion,event:r.event,branch:r.head_branch,head:r.head_sha,title:merging(r.display_title,pulls),url:r.html_url,at:r.run_started_at,took:new Date(r.updated_at)-new Date(r.run_started_at)})),
   commits:commits.filter(c=>c.parents.length<2).reverse().map(c=>({title:c.commit.message.split('\n')[0],url:c.html_url,at:c.commit.committer.date}))}
 }catch{work=work?{...work,stale:true}:undefined}
}
function showWorkMeters(now){
 const none='–',pulls=work?.pulls??[],done=(work?.runs??[]).filter(r=>r.status==='completed'&&r.conclusion!=='cancelled'),good=done.filter(r=>r.conclusion==='success').length,quick=done.find(r=>r.event==='pull_request'&&r.conclusion==='success')
 const open=pulls.filter(p=>p.state==='open'),today=pulls.filter(p=>released(p)&&koreanDay(p.at)===koreanDay(now)).length,running=(work?.runs??[]).length-(work?.runs??[]).filter(r=>r.status==='completed').length
 const state=level=>!work?'':work.stale?'':level,count=work?.commits.length??0
 $('meters').replaceChildren(
  ring('열린 PR',work?open.length+'개':none,open.length/3,state(open.length?'warn':'good'),open[0]?.title??(work?'기다리는 PR 없음':'확인 못 함')),
  ring('오늘 배포',work?today+'번':none,today/10,state('good'),'운영에 병합된 PR 기준'),
  ring('마지막 배포',work?.last?ago(work.last,now):none,work?.last?1-Math.min(1,(now-new Date(work.last))/(3*864e5)):0,state('good'),pulls.find(p=>released(p)&&p.at===work.last)?.title??''),
  ring('검사 성공',done.length?`${good}/${done.length}`:none,done.length?good/done.length:0,state(runLevel(done[0])),running?`지금 ${running}개 도는 중`:'최근 검사 기준'),
  ring('검사 시간',quick?minutes(quick.took):none,quick?quick.took/12e5:0,state('good'),'마지막 PR 검사'),
  ring('새 작업',work?count+'개':none,count/40,state('good'),'아직 배포 전'))
}
function showPulls(data,now){
 const failed=()=>[nothing('깃허브에 묻지 못했어요. 잠시 뒤에 다시 물어봐요.')],names={open:['열림','good'],merged:['병합','violet'],closed:['닫힘','']}
 const list=(work?.pulls??[]).filter(p=>!pullView||p.state===pullView)
 $('pullList').replaceChildren(...!work?failed():list.length?list.map(p=>{
  const run=work.runs.find(r=>r.event==='pull_request'&&r.head===p.head),live=p.state==='merged'&&data.build&&p.sha?.startsWith(data.build)
  return row(el('span',{className:'name',title:p.title},outside(p.url,'#'+p.number),' '+p.title),el('span',{className:'end'},live?el('b',{className:'live'},'운영 중'):'',run?tone('검사 '+runWord(run).replace('검사 ',''),runLevel(run)||'off'):'',' ',mark(...names[p.state]),' '+ago(p.at,now)))
 }):[nothing(pullView==='open'?'지금 열린 PR이 없어요.':'PR이 없어요.')])
 $('runList').replaceChildren(...!work?failed():work.runs.slice(0,20).map(r=>row(el('span',{className:'name',title:r.title},outside(r.url,runName(r)),' '+r.title),el('span',{className:'end'},tone(runWord(r),runLevel(r)||'off'),r.status==='completed'?` ${minutes(r.took)} · ${ago(r.at,now)}`:' '+ago(r.at,now)))))
 $('workCount').textContent=work?.last?`아직 배포 전 · 지난 배포 ${at(work.last)}`:''
 $('workList').replaceChildren(...!work?failed():work.commits.length?work.commits.map(c=>row(el('span',{className:'name',title:c.title},outside(c.url,c.title)),el('span',{className:'end'},ago(c.at,now)))):[nothing('배포를 기다리는 작업이 없어요.')])
 $('workOf').hidden=!work?.stale;$('workOf').textContent=work?.stale?`깃허브가 대답하지 않아요 · 마지막 확인 ${ago(work.asOf,Date.now())}`:''
}
