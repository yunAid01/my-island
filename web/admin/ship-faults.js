// Releases that stumbled: the failed checks of GitHub, in plain words. One question
// every ten minutes, and one more for each failure nobody has got past yet.
let shipRuns,shipRunsAt=0
const shipJobs={}
const jobNames=[[/^rules/,'코드 규칙과 빌드'],[/^tests/,'자동 시험'],[/^browser/,'게임 화면 검사'],[/^preview/,'미리보기 확인'],[/^production/,'배포 뒤 운영 확인'],[/^tea-studio/,'모형 검사'],[/^review-plan/,'검사 준비']]
const jobName=name=>{const part=/\((.+)\)/.exec(name)?.[1];return (jobNames.find(([look])=>look.test(name))?.[1]??name)+(part?` (${part})`:'')}
const stumbled=run=>run.status==='completed'&&['failure','timed_out','startup_failure'].includes(run.conclusion)
// The same branch passing later settles it; a check still running may yet do so.
function sortRuns(runs){
 return runs.filter(stumbled).map(run=>{
  const later=runs.filter(r=>r.head_branch===run.head_branch&&r.event===run.event&&r.created_at>run.created_at)
  return {id:run.id,title:run.display_title,at:run.updated_at,sha:run.head_sha,url:run.html_url,live:run.head_branch==='main',
   solved:later.find(r=>r.conclusion==='success')?.updated_at,again:later.some(r=>r.status!=='completed'),newer:later.some(stumbled)}
 }).filter(f=>f.solved||!f.newer)
}
async function lookShipFaults(now=Date.now()){
 if(now-shipRunsAt<600000)return
 shipRunsAt=now
 const get=async path=>{const r=await fetch(repo+path,{signal:AbortSignal.timeout(8000),headers:{Accept:'application/vnd.github+json'}});if(!r.ok)throw Error();return r.json()}
 try{
  shipRuns=sortRuns((await get('actions/workflows/island.yml/runs?per_page=40')).workflow_runs)
  for(const f of shipRuns.filter(f=>!f.solved).slice(0,2))shipJobs[f.id]??=(await get(`actions/runs/${f.id}/jobs?per_page=60`)).jobs
   .filter(j=>j.conclusion==='failure'&&j.name!=='verify').map(j=>({name:jobName(j.name),step:j.steps?.find(s=>s.conclusion==='failure')?.name??'',url:j.html_url}))
 }catch{}
}
const openShipFaults=()=>(shipRuns??[]).filter(f=>!f.solved)
