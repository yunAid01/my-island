import test from 'node:test'
import assert from 'node:assert/strict'
import {checkProduction} from '../tools/production-smoke.mjs'
import {checkDeployedApi} from '../tools/deployed-api-check.mjs'
const sha='a'.repeat(40),other='b'.repeat(40)
function fake({heads=[sha],states=['success'],status=401}={}){
 const calls=[];let h=0,s=0
 async function request(url,options){
  const u=String(url);calls.push([u,options]);
  if(u.includes('api.github.com')){
   assert.equal(options.headers.Authorization,'Bearer fake-test-token')
   if(u.endsWith('/git/ref/heads/main'))return Response.json({object:{sha:heads[Math.min(h++,heads.length-1)]}})
   assert.ok(u.endsWith('/commits/'+sha+'/status'));return Response.json({statuses:[{context:'Vercel',state:states[Math.min(s++,states.length-1)]}]})
  }
  if(u.includes('/api/islands')){assert.equal(options.headers,undefined);assert.equal(options.method,undefined);return new Response(null,{status})}
  assert.equal(options.headers.Authorization,undefined);assert.equal(options.method,'POST');assert.match(u,/^https:\/\/my-island-zeta\.vercel\.app\/api\/(profile|garden|cards|admin)$/)
  return new Response(null,{status})
 }
 return {calls,request}
}
const run=(f)=>checkProduction({repo:'yunAid01/my-island',sha,token:'fake-test-token',request:f.request,wait:async()=>{},attempts:3,log:()=>{}})
test('production smoke waits for exact Vercel readiness and probes all five APIs without auth or save writes',async()=>{
 const f=fake({states:['pending','success']});assert.equal(await run(f),'passed')
 assert.deepEqual(f.calls.filter(([u])=>u.includes('vercel.app')).map(([u,o])=>[new URL(u).pathname,o.body&&JSON.parse(o.body).op]),[['/api/profile','load'],['/api/garden','read'],['/api/cards','read'],['/api/admin','overview'],['/api/islands',undefined]])
})
test('production smoke never probes superseded SHA or failed deploy and rejects unhealthy API',async()=>{
 const newer=fake({heads:[other]});assert.equal(await run(newer),'superseded');assert.equal(newer.calls.length,1)
 const failed=fake({states:['failure']});await assert.rejects(run(failed),/failed/);assert.equal(failed.calls.length,2)
 await assert.rejects(run(fake({states:['pending']})),/bounded wait/)
 await assert.rejects(run(fake({status:500})),/must start/)
 await assert.rejects(checkDeployedApi('https://user:secret@example.com/'),/HTTPS deployment origin/)
})
