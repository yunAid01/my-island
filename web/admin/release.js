// The public record of the last release. The repository is public, so the owner's
// own browser asks GitHub directly: no key, and only a few questions an hour.
const repo='https://api.github.com/repos/yunAid01/my-island/'
const checkNames={verify:'자동 검사',production:'배포 뒤 운영 확인'}
let release,releaseAt=0
const checkLevel=c=>c.status!=='completed'?'warn':['success','skipped','neutral'].includes(c.conclusion)?'good':'bad'
async function lookRelease(now=Date.now(),wait){
 const settled=!release?.stale&&release?.vercel==='success'&&release.checks.every(c=>c.level!=='warn')
 if(now-releaseAt<(wait??(settled?600000:180000)))return
 releaseAt=now
 const get=async path=>{const r=await fetch(repo+path,{signal:AbortSignal.timeout(8000),headers:{Accept:'application/vnd.github+json'}});if(!r.ok)throw Error();return r.json()}
 try{
  const [status,runs,pulls]=await Promise.all([get('commits/main/status'),get('commits/main/check-runs?per_page=50'),get('pulls?state=closed&base=main&sort=updated&direction=desc&per_page=8')])
  const newest={}
  for(const run of runs.check_runs)if(checkNames[run.name]&&!(newest[run.name]?.id>run.id))newest[run.name]=run
  release={asOf:now,sha:status.sha,vercel:status.statuses.find(s=>s.context==='Vercel')?.state??'pending',
   checks:Object.values(newest).map(c=>({name:checkNames[c.name],level:checkLevel(c),at:c.completed_at,url:c.html_url})),
   recent:pulls.filter(p=>p.merged_at).sort((a,b)=>a.merged_at<b.merged_at?1:-1).slice(0,5).map(p=>({number:p.number,title:p.title,at:p.merged_at,sha:p.merge_commit_sha,url:p.html_url}))}
 }catch{release=release?{...release,stale:true}:undefined}
}
const outside=(url,text)=>/^https:\/\/(github\.com|vercel\.com)\//.test(url)?el('a',{href:url,target:'_blank',rel:'noopener'},text):text
function showRelease(data,doors,ship,now){
 const live=release?.recent.find(r=>r.sha.startsWith(data.build)),words={good:'정상',warn:'진행 중',bad:'문제',unknown:'확인 못 함'}
 const line=(name,level,note='')=>row(el('span',{},name),el('span',{className:'end'},note?note+' · ':'',el('b',{className:'state '+level},words[level]))),known=(name,level,note)=>line(name,levelNow(release,level),note)
 const site=doors.find(d=>d.path==='/'),others=doors.filter(d=>d.path!=='/')
 $('release').replaceChildren(
  row(el('span',{},'지금 공개된 버전'),end([live&&'#'+live.number,data.build].filter(Boolean).join(' · ')||'모름')),
  ...release?.stale?[row(el('span',{className:'warn'},'깃허브가 대답하지 않아요'),end(ago(release.asOf,Date.now())+'에 마지막으로 확인'))]:[],
  known('Vercel 배포',!release?'unknown':release.vercel==='success'?'good':['failure','error'].includes(release.vercel)?'bad':'warn'),
  ...release?release.checks.map(c=>known(c.name,c.level,c.at?ago(c.at,now):'')):[line('자동 검사','unknown')],
  line('게임 사이트',!site?'unknown':site.ok?'good':'bad',site?.ms?(site.ms/1000).toFixed(1)+'초':''),
  line('게임 서버',!others.length?'unknown':others.every(d=>d.ok)?'good':'bad',others.length?`${others.filter(d=>d.ok).length}/${others.length}곳 응답`:''))
 $('releases').replaceChildren(...release?.recent.length?release.recent.map(r=>row(el('span',{},outside(r.url,'#'+r.number),' '+r.title),end(ago(r.at,now)))):[row('깃허브에 묻지 못했어요. 3분 뒤에 다시 물어볼게요.')])
 return live
}
