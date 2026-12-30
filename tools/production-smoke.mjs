// Main-only release check. Confirm the exact Git SHA's Vercel status before probing the live alias.
import {checkDeployedApi,checkServedCommit} from './deployed-api-check.mjs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const production='https://my-island-zeta.vercel.app/'
const sleep=ms=>new Promise(ok=>setTimeout(ok,ms))
export async function checkProduction({repo,sha,token,request=fetch,wait=sleep,attempts=24,log=console.log}){
 if(repo!=='yunAid01/my-island'||! /^[a-f0-9]{40}$/.test(sha??'')||!token)throw Error('Expected repository, commit SHA and GitHub read token')
 const api='https://api.github.com/repos/'+repo
 async function github(path){
  const r=await request(api+path,{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(10000)})
  if(!r.ok)throw Error('GitHub release-status request failed: '+r.status)
  return r.json()
 }
 const current=async()=>(await github('/git/ref/heads/main')).object?.sha===sha
 for(let i=0;i<attempts;i++){
  if(!await current()){log('Superseded by a newer main; do not test a different release.');return 'superseded'}
  const statuses=(await github('/commits/'+sha+'/status')).statuses??[]
  const vercel=statuses.find(s=>s.context==='Vercel')
  if(vercel?.state==='failure'||vercel?.state==='error')throw Error('Exact release Vercel deployment failed')
  if(vercel?.state==='success'){
   if(!await current()){log('Superseded before smoke check.');return 'superseded'}
   // Only GitHub gets the token above. The real game probes are unauthenticated.
   await checkServedCommit(production,sha,{request,log,wait})
   await checkDeployedApi(production,request,log)
   if(!await current()){log('Superseded during smoke check; do not claim current deployment.');return 'superseded'}
   log('PASS smoke for exact main '+sha);return 'passed'
  }
  if(i+1<attempts)await wait(5000)
 }
 throw Error('Exact release Vercel status did not become ready within the bounded wait')
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await checkProduction({repo:process.env.GITHUB_REPOSITORY,sha:process.env.GITHUB_SHA,token:process.env.GITHUB_TOKEN})
