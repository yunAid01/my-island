// Read-only deployed-function smoke: no account tokens, no DB writes.
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
function origin(address){
 const site=new URL(address)
 if(site.protocol!=='https:'||site.username||site.password||site.search||site.hash||site.pathname!=='/')throw Error('Provide the HTTPS deployment origin only')
 return site
}
// The entry page carries the commit it was built from (tools/build.mjs), so this
// proves which version visitors get. The public address can lag a few seconds.
export async function checkServedCommit(address,sha,{request=fetch,log=console.log,wait=ms=>new Promise(ok=>setTimeout(ok,ms)),tries=12}={}){
 const site=origin(address),mark="build:'"+sha.slice(0,7)+"'"
 let seen
 for(let i=0;i<tries;i++){
  if(i)await wait(5000)
  const response=await request(site,{redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(15000)})
  seen=response.status
  if(response.status===200&&(await response.text()).includes(mark)){log('PASS page: serves exactly '+sha.slice(0,7));return}
 }
 throw Error('The page at '+site.host+' does not serve '+sha.slice(0,7)+' (last status '+seen+')')
}
export async function checkDeployedApi(address,request=fetch,log=console.log){
 const site=origin(address)
 for(const [route,op] of [['profile','load'],['garden','read'],['cards','read'],['admin','overview']]){
  const response=await request(new URL('/api/'+route,site),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op}),redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000)})
  assert.equal(response.status,401,route+' must start and reject unauthenticated reads, not crash')
  log('PASS '+route+': deployed function starts and rejects unauthenticated access')
 }
 const isle=await request(new URL('/api/islands?id=dankook&part=page',site),{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000)})
 assert.equal(isle.status,401,'islands must start and reject visitors without a ticket, not crash')
 log('PASS islands: deployed function starts and rejects unauthenticated access')
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await checkDeployedApi(process.argv[2]??'https://my-island-zeta.vercel.app/')
