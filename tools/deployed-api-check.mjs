// Read-only deployed-function smoke: no account tokens, no DB writes.
import assert from 'node:assert/strict'
const site=new URL(process.argv[2]??'https://my-island-zeta.vercel.app/')
if(site.protocol!=='https:'||site.username||site.password||site.search||site.hash)throw Error('Provide the HTTPS deployment origin only')
for(const [route,op] of [['profile','load'],['garden','read'],['cards','read']]){
 const response=await fetch(new URL('/api/'+route,site),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op}),redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000)})
 assert.equal(response.status,401,route+' must start and reject unauthenticated reads, not crash')
 console.log('PASS '+route+': deployed function starts and rejects unauthenticated access')
}
