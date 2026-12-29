// Read-only deployed-function smoke: no account tokens, no DB writes.
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
export async function checkDeployedApi(address,request=fetch,log=console.log){
 const site=new URL(address)
 if(site.protocol!=='https:'||site.username||site.password||site.search||site.hash||site.pathname!=='/')throw Error('Provide the HTTPS deployment origin only')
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
