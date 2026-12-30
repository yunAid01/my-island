import test from 'node:test'
import assert from 'node:assert/strict'
import {checkProduction} from '../tools/production-smoke.mjs'
import {checkPreview} from '../tools/preview-smoke.mjs'
import {checkDeployedApi} from '../tools/deployed-api-check.mjs'
const sha='a'.repeat(40),other='b'.repeat(40)
function fake({heads=[sha],states=['success'],status=401,built=sha}={}){
 const calls=[];let h=0,s=0
 async function request(url,options){
  const u=String(url);calls.push([u,options]);
  if(u.includes('api.github.com')){
   assert.equal(options.headers.Authorization,'Bearer fake-test-token')
   if(u.endsWith('/git/ref/heads/main'))return Response.json({object:{sha:heads[Math.min(h++,heads.length-1)]}})
   assert.ok(u.endsWith('/commits/'+sha+'/status'));return Response.json({statuses:[{context:'Vercel',state:states[Math.min(s++,states.length-1)]}]})
  }
  if(u==='https://my-island-zeta.vercel.app/'){assert.equal(options.headers,undefined);return new Response("build:'"+built.slice(0,7)+"'")}
  if(u.includes('/api/islands')){assert.equal(options.headers,undefined);assert.equal(options.method,undefined);return new Response(null,{status})}
  assert.equal(options.headers.Authorization,undefined);assert.equal(options.method,'POST');assert.match(u,/^https:\/\/my-island-zeta\.vercel\.app\/api\/(profile|garden|cards|admin)$/)
  return new Response(null,{status})
 }
 return {calls,request}
}
const run=(f)=>checkProduction({repo:'yunAid01/my-island',sha,token:'fake-test-token',request:f.request,wait:async()=>{},attempts:3,log:()=>{}})
test('production smoke waits for exact Vercel readiness and probes all five APIs without auth or save writes',async()=>{
 const f=fake({states:['pending','success']});assert.equal(await run(f),'passed')
 assert.deepEqual(f.calls.filter(([u])=>u.includes('vercel.app')).map(([u,o])=>[new URL(u).pathname,o.body&&JSON.parse(o.body).op]),[['/',undefined],['/api/profile','load'],['/api/garden','read'],['/api/cards','read'],['/api/admin','overview'],['/api/islands',undefined]])
})
test('production smoke never probes superseded SHA or failed deploy and rejects unhealthy API',async()=>{
 const newer=fake({heads:[other]});assert.equal(await run(newer),'superseded');assert.equal(newer.calls.length,1)
 const failed=fake({states:['failure']});await assert.rejects(run(failed),/failed/);assert.equal(failed.calls.length,2)
 await assert.rejects(run(fake({states:['pending']})),/bounded wait/)
 await assert.rejects(run(fake({status:500})),/must start/)
 await assert.rejects(run(fake({built:other})),/does not serve/)
 await assert.rejects(checkDeployedApi('https://user:secret@example.com/'),/HTTPS deployment origin/)
})
test('preview smoke proves the exact commit behind the login wall and never sends the key elsewhere',async()=>{
 const pages=[],ok={sha,secret:'fake-bypass',token:'fake-test-token',repo:'yunAid01/my-island',wait:async()=>{},log:()=>{}}
 const request=wall=>async(url,options)=>{
  const u=String(url),key=new Headers(options.headers).get('x-vercel-protection-bypass')
  if(u.includes('api.github.com')){assert.equal(key,null);return Response.json({statuses:[{context:'Vercel',state:'success'}]})}
  assert.equal(key,'fake-bypass');assert.equal(new Headers(options.headers).get('authorization'),null);pages.push(new URL(u).pathname)
  if(wall)return new Response(null,{status:302})
  return u.includes('/api/')?new Response(null,{status:401}):new Response("build:'"+sha.slice(0,7)+"'")
 }
 assert.equal(await checkPreview({...ok,request:request(false)}),'passed');assert.equal(pages.length,6)
 await assert.rejects(checkPreview({...ok,request:request(true)}),/does not serve/)
 assert.equal(await checkPreview({...ok,secret:'',request:()=>assert.fail('no key, no request')}),'unavailable')
})
