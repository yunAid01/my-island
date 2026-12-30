// The release preview's own check: the exact commit is up and its functions start.
// The preview is behind the Vercel login, so this needs the project's automation
// key (repository secret VERCEL_AUTOMATION_BYPASS_SECRET). Without the key it says
// so and proves nothing; the production check after the merge still runs.
import {checkDeployedApi,checkServedCommit} from './deployed-api-check.mjs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const preview='https://my-island-git-work-motion-studio-jiwons-projects-a2a608c9.vercel.app/'
const sleep=ms=>new Promise(ok=>setTimeout(ok,ms))
export async function checkPreview({repo,sha,token,secret,request=fetch,wait=sleep,attempts=60,log=console.log}){
 if(repo!=='yunAid01/my-island'||!/^[a-f0-9]{40}$/.test(sha??'')||!token)throw Error('Expected repository, commit SHA and GitHub read token')
 if(!secret){log('::warning::Preview not checked: the repository secret VERCEL_AUTOMATION_BYPASS_SECRET is not set.');return 'unavailable'}
 for(let i=0;i<attempts;i++){
  if(i)await wait(5000)
  const r=await request('https://api.github.com/repos/'+repo+'/commits/'+sha+'/status',{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(10000)})
  if(!r.ok)throw Error('GitHub status request failed: '+r.status)
  const state=(await r.json()).statuses?.find(s=>s.context==='Vercel')?.state
  if(state==='failure'||state==='error')throw Error('The preview deployment of this commit failed')
  if(state!=='success')continue
  const probe=(url,options)=>request(url,{...options,headers:{...options.headers,'x-vercel-protection-bypass':secret}})
  await checkServedCommit(preview,sha,{request:probe,log,wait})
  await checkDeployedApi(preview,probe,log)
  return 'passed'
 }
 throw Error('The preview of this commit was not ready in time')
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))
 await checkPreview({repo:process.env.GITHUB_REPOSITORY,sha:process.env.REVIEW_SHA,token:process.env.GITHUB_TOKEN,secret:process.env.VERCEL_AUTOMATION_BYPASS_SECRET})
