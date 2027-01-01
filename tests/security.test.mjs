import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {entryGuard,placeOf,quietMs,wrongMost} from '../server/entry-guard.js'
import {pagePolicy,withPolicy} from '../tools/page-policy.mjs'
import {issueFour} from '../server/four-worlds/token.js'
const from=ip=>({headers:{'x-real-ip':ip}})
const answer=()=>({code:0,headers:{},setHeader(k,v){this.headers[k]=v},removeHeader(k){delete this.headers[k]},status(n){this.code=n;return this},end(v){this.body=v}})

test('wrong passwords close the entrance for that place only, and it opens again',()=>{
 let now=1e6
 const guard=entryGuard(()=>now),me=from('203.0.113.7')
 for(let i=0;i<wrongMost;i++){assert.equal(guard.wait(me),0);guard.miss(me)}
 assert.equal(guard.wait(me),quietMs/1000)
 assert.equal(guard.wait(from('203.0.113.8')),0)
 now+=quietMs;assert.equal(guard.wait(me),0)
})
test('a right password takes its count back, and no address means no limit',()=>{
 const guard=entryGuard(()=>1),me=from('203.0.113.7')
 for(let i=0;i<50;i++)guard.miss(me)()
 assert.equal(guard.wait(me),0)
 for(let i=0;i<50;i++){guard.miss({headers:{}});guard.miss({})}
 assert.equal(guard.wait({}),0)
})
test('the many addresses of one IPv6 home are one place',()=>{
 assert.equal(placeOf(from('2001:db8:0:1::5')),placeOf(from('2001:0db8:0000:0001:aaaa:bbbb:cccc:dddd')))
 assert.notEqual(placeOf(from('2001:db8:0:1::5')),placeOf(from('2001:db8:0:2::5')))
 for(const odd of ['','x','1.2.3.4, 5.6.7.8',['1.2.3.4'],undefined,'1'.repeat(99)])assert.equal(placeOf(from(odd)),'')
})
test('every password entrance refuses a place that keeps guessing, before storage is asked',async t=>{
 const names=['VERCEL_ENV','ISLAND_PASS','ISLAND_SAVE_PREVIEW_KEY','ISLAND_SAVE_KEY'],before=Object.fromEntries(names.map(n=>[n,process.env[n]])),real=globalThis.fetch
 t.after(()=>{globalThis.fetch=real;for(const n of names)if(before[n]===undefined)delete process.env[n];else process.env[n]=before[n]})
 Object.assign(process.env,{VERCEL_ENV:'preview',ISLAND_PASS:'fixture-password-only',ISLAND_SAVE_PREVIEW_KEY:'c'.repeat(64),ISLAND_SAVE_KEY:'d'.repeat(64)})
 let asked=0
 globalThis.fetch=async()=>{asked++;return Response.json({account:null})}
 const {default:game}=await import('../api/game.js'),{default:world}=await import('../api/world.js')
 const shared=(ip,body)=>{const res=answer();return game({method:'POST',headers:{'x-real-ip':ip,'x-island-role':'choose'},body},res).then(()=>res)}
 for(let i=0;i<wrongMost;i++)assert.equal((await shared('198.51.100.1','wrong')).code,401)
 const closed=await shared('198.51.100.1','fixture-password-only')
 assert.equal(closed.code,429);assert.ok(Number(closed.headers['Retry-After'])>0)
 assert.equal((await shared('198.51.100.2','fixture-password-only')).code,200)
 // The same count holds for the four worlds and the admin page.
 const four=answer();await game({method:'POST',headers:{'x-real-ip':'198.51.100.1','x-island-world':'dkrc'},body:{login:'jiwon',password:'wrong-password-12345'}},four)
 const admin=answer();await world({method:'POST',query:{admin:'1'},headers:{'x-real-ip':'198.51.100.1','content-type':'application/json'},body:{op:'login',login:'jiwon',password:'wrong-password-12345'}},admin)
 assert.deepEqual([four.code,admin.code,asked],[429,429,0])
 // A burst at once is counted too.
 const burst=await Promise.all(Array.from({length:40},()=>{const res=answer();return world({method:'POST',query:{admin:'1'},headers:{'x-real-ip':'198.51.100.3','content-type':'application/json'},body:{op:'login',login:'jiwon',password:'wrong-password-12345'}},res).then(()=>res.code)}))
 assert.equal(burst.filter(c=>c===401).length,wrongMost);assert.equal(burst.filter(c=>c===429).length,40-wrongMost)
})
test('hostile bodies never crash a request or reach another answer than a refusal',async t=>{
 const names=['VERCEL_ENV','ISLAND_PASS','ISLAND_SAVE_PREVIEW_KEY','ISLAND_SAVE_KEY'],before=Object.fromEntries(names.map(n=>[n,process.env[n]])),real=globalThis.fetch,said=console.error
 t.after(()=>{globalThis.fetch=real;console.error=said;for(const n of names)if(before[n]===undefined)delete process.env[n];else process.env[n]=before[n]})
 const key='c'.repeat(64);console.error=()=>{}
 Object.assign(process.env,{VERCEL_ENV:'preview',ISLAND_PASS:'fixture-password-only',ISLAND_SAVE_PREVIEW_KEY:key,ISLAND_SAVE_KEY:'d'.repeat(64)})
 const written=[]
 globalThis.fetch=async(_url,{body})=>{const b=JSON.parse(body);if(b.writes?.length)written.push(b.writes);return Response.json({docs:Object.fromEntries((b.reads??[]).map(r=>[r.id,{revision:0,state:null}]))})}
 const token='Bearer '+issueFour(key,{world:'dkrc',account:'jiwon',session:'00000000-0000-4000-8000-000000000000'})
 const deep=JSON.parse('['.repeat(900)+']'.repeat(900)),proto=JSON.parse('{"op":"save","revision":1,"state":{"__proto__":{"x":1},"constructor":1}}')
 const odd=[undefined,null,'',0,[],{},'{','null','[]',"' or 1=1 --",deep,proto,
  ...["' or 1=1 --",'<script>alert(1)</script>',null,1,[],{},'__proto__','constructor','load','save','read','attack','claim','villageRead','villageSend','villageRemove','giftPut','giftTake','list','image','add','create','join','bug','report','my-bugs'].flatMap(op=>[
   {op},{op,id:{},to:'__proto__',text:{},state:null,revision:-1},{op,id:"'; drop table x;--",index:1e9,crop:-1,expected:null,plots:[null],message:{},text:'<img src=x onerror=alert(1)>',to:99}])]
 for(const [name,query] of [['profile'],['garden'],['cards'],['hunt'],['personal-farm'],['common-farm'],['resources'],['world'],['world',{photos:'1'}],['world',{admin:'1'}]]){
  const handler=(await import('../api/'+name+'.js')).default
  for(const body of odd)for(const authorization of [token,undefined,'Bearer f1.dkrc.jiwon',token.replace('jiwon','yejin')]){
   const res=answer()
   await handler({method:'POST',query:query??{},headers:{'content-type':'application/json',...(authorization?{authorization}:{})},body},res)
   assert.ok(res.code>=200&&res.code<=503&&res.code!==500,name+' '+res.code)
   if(authorization!==token)assert.ok(res.code>=400,name+' answered without a valid sign-in')
   if(res.body!==undefined)assert.doesNotMatch(String(res.body),/\bat .*:\d+:\d+|node_modules|supabase/i,name+' leaked details')
  }
 }
 assert.equal({}.x,undefined)
 for(const writes of written)for(const {id} of writes)assert.match(id,/^(e\/dkrc\/jiwon|w\/dkrc\/[a-z0-9-]+)$/)
})
test('the entry page may run only its own scripts and talk only to the game',async()=>{
 const page='<head><meta charset="utf-8"></head><script>const a=1</script>',policy=pagePolicy(page,{live:true})
 assert.ok(policy.includes("'sha256-"+createHash('sha256').update('const a=1').digest('base64')+"'"))
 const scripts=/script-src ([^;]*)/.exec(policy)[1]
 assert.doesNotMatch(scripts,/unsafe|https?:|\*/)
 assert.equal(/connect-src ([^;]*)/.exec(policy)[1],"'self' data: blob: wss://ohluxikhsosbldkoneft.supabase.co")
 // Far islands start from a module script; closed today, they must still open once listed again.
 assert.ok(pagePolicy(page,{visits:['<script type="module">const b=2</script>']}).includes(createHash('sha256').update('const b=2').digest('base64')))
 assert.match(withPolicy(page),/^<head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy"/)
 assert.throws(()=>withPolicy('<head><meta charset="utf-8"><button onclick="x()"></button><script>1</script>'),/handler/)
 withPolicy(await readFile(new URL('../web/index.html',import.meta.url),'utf8'))
})
test('the host sends the protective headers, and only Notion may frame the game',async()=>{
 const {headers,installCommand}=JSON.parse(await readFile(new URL('../vercel.json',import.meta.url),'utf8'))
 const at=source=>Object.fromEntries(headers.filter(h=>h.source===source).flatMap(h=>h.headers.map(x=>[x.key,x.value])))
 for(const name of ['X-Content-Type-Options','Referrer-Policy','Permissions-Policy','Cross-Origin-Opener-Policy'])assert.ok(at('/(.*)')[name],name)
 // The owner's Notion page shows the game itself, so Notion alone may frame it; X-Frame-Options cannot name a site.
 for(const source of ['/','/index.html']){assert.equal(at(source)['Content-Security-Policy'],"frame-ancestors https://app.notion.com https://www.notion.so https://notion.so");assert.ok(!('X-Frame-Options' in at(source)))}
 assert.ok(!('X-Frame-Options' in at('/(.*)'))&&!('Content-Security-Policy' in at('/(.*)')))
 // Packages may not run code of their own on the machine that holds the keys.
 assert.match(installCommand,/--ignore-scripts/)
})
test('the checks on GitHub run only reviewed versions of borrowed steps',async()=>{
 const flow=await readFile(new URL('../.github/workflows/island.yml',import.meta.url),'utf8'),uses=[...flow.matchAll(/^\s+(?:- )?uses: (\S+)/gm)].map(m=>m[1])
 assert.ok(uses.length);for(const step of uses)assert.match(step,/^actions\/[\w-]+@[0-9a-f]{40}$/)
 assert.match(flow,/npm audit --omit=dev --audit-level=high\n/);assert.doesNotMatch(flow,/pull_request_target/)
})
