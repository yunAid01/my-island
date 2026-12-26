import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,appendFileSync,mkdirSync} from 'node:fs'
import {matchingPr,matchingRun,jobsPassed,receiptMatches} from './ci-review-proof.mjs'
const env=process.env
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim()
const output=(key,value)=>appendFileSync(env.GITHUB_OUTPUT,key+'='+value+'\n')
async function request(path){
 const response=await fetch('https://api.github.com/repos/'+env.GITHUB_REPOSITORY+'/'+path,{
  headers:{Authorization:'Bearer '+env.GITHUB_TOKEN,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},signal:AbortSignal.timeout(10000)})
 if(!response.ok)throw Error('Review lookup unavailable '+response.status)
 return response.json()
}
async function main(){
 const mode=process.argv[2],repo=env.GITHUB_REPOSITORY,commit=git('rev-parse','HEAD'),tree=git('rev-parse','HEAD^{tree}')
 if(commit!==env.GITHUB_SHA)throw Error('Checkout mismatch')
 if(mode==='receipt'){
  const {pull_request:pr}=JSON.parse(readFileSync(env.GITHUB_EVENT_PATH,'utf8'))
  if(env.GITHUB_EVENT_NAME!=='pull_request'||pr.head.repo.full_name!==repo||pr.base.repo.full_name!==repo)throw Error('Not a same repository PR')
  mkdirSync('.local-only',{recursive:true})
  writeFileSync('.local-only/review-receipt.json',JSON.stringify({version:1,repo,number:pr.number,head:pr.head.sha,run:Number(env.GITHUB_RUN_ID),attempt:Number(env.GITHUB_RUN_ATTEMPT),commit,tree}))
  return
 }
 if(env.GITHUB_EVENT_NAME!=='push'||env.GITHUB_REF!=='refs/heads/main')throw Error('Not main push')
 if(mode==='find'){
  const pr=matchingPr(await request('commits/'+commit+'/pulls'),repo,commit)
  if(!pr)return
  const data=await request('actions/runs?event=pull_request&head_sha='+pr.head.sha+'&per_page=100')
  const run=matchingRun(data.workflow_runs,repo,pr)
  if(!run||!jobsPassed((await request('actions/runs/'+run.id+'/attempts/'+run.run_attempt+'/jobs?per_page=100')).jobs))return
  for(const [k,v] of Object.entries({number:pr.number,head:pr.head.sha,run:run.id,attempt:run.run_attempt}))output(k,v)
  return
 }
 if(mode==='confirm'){
  const receipt=JSON.parse(readFileSync('.local-only/review-receipt.json','utf8'))
  const expected={repo,number:Number(env.REVIEW_PR),head:env.REVIEW_HEAD,run:Number(env.REVIEW_RUN),attempt:Number(env.REVIEW_ATTEMPT),tree}
  output('reuse',receiptMatches(receipt,expected)?'true':'false')
 }
}
try{await main()}catch(error){console.log('Full review required:',error.message);if(process.argv[2]==='receipt')process.exitCode=1}
