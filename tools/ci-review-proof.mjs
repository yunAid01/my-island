// A successful same-repo PR must have checked the identical Git tree.
// Failure, cancel, stale artifact or any API uncertainty falls back to full CI.
export const requiredJobs=['rules','verify','tea-studio','browser (shows)','browser (together)','browser (1280)','browser (1280-village)','browser (390)','browser (390-village)','receipt']
const sha=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v)
const positive=n=>Number.isSafeInteger(n)&&n>0
export function matchingPr(prs,repo,commit){
 if(!sha(commit)||!Array.isArray(prs))return null
 const matches=prs.filter(p=>p.merged_at&&p.merge_commit_sha===commit&&p.base?.ref==='main'&&p.base.repo?.full_name===repo&&p.head?.repo?.full_name===repo&&sha(p.head.sha)&&positive(p.number))
 return matches.length===1?matches[0]:null
}
export function matchingRun(runs,repo,pr){
 if(!Array.isArray(runs)||!pr)return null
 return runs.filter(r=>r.event==='pull_request'&&r.status==='completed'&&r.conclusion==='success'&&r.path==='.github/workflows/island.yml'&&r.repository?.full_name===repo&&r.head_sha===pr.head.sha&&positive(r.id)&&positive(r.run_attempt)&&
  Array.isArray(r.pull_requests)&&r.pull_requests.some(p=>p.number===pr.number&&p.head?.sha===pr.head.sha)).sort((a,b)=>b.id-a.id)[0]??null
}
export function jobsPassed(jobs){
 return Array.isArray(jobs)&&requiredJobs.every(name=>{
  const matches=jobs.filter(j=>j.name===name)
  return matches.length===1&&matches[0].status==='completed'&&matches[0].conclusion==='success'
 })
}
export function receiptMatches(receipt,{repo,number,head,run,attempt,tree}){
 return !!receipt&&receipt.version===1&&receipt.repo===repo&&receipt.number===number&&receipt.head===head&&receipt.run===run&&receipt.attempt===attempt&&sha(receipt.commit)&&sha(tree)&&receipt.tree===tree
}
