import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import vm from 'node:vm'
import {frames,scrub} from '../server/admin/scrub.js'
import {adminSignIn,isAdmin,isViewer,opening,openingView} from '../server/admin/session.js'
import {viewable} from '../server/admin/handler.js'
import {errorNote,sendNote} from '../server/admin/note.js'
import {notionPage} from '../tools/admin/page.mjs'
import {restore} from '../server/admin/backups.js'
import {bugState,sendBug} from '../server/admin/bugs.js'
import {applyChanges,manage} from '../server/admin/manage.js'
import {initialAccountProfile} from '../server/account-profile-fields.js'
const key='a'.repeat(64)

test('error text keeps its shape and loses words, names and secrets',()=>{
 assert.equal(scrub("Cannot read properties of undefined (reading 'x')",300),"Cannot read properties of undefined (reading 'x')")
 for(const text of ['"우리 비밀" is not valid JSON','보낸 말: 안녕, 진주','Bearer f1.dkrc.jiwon.abc','f1.dkrc.jiwon.x','a@b.co','k'.repeat(40),"bad 'hello there friend' text"])
  assert.doesNotMatch(scrub(text,300),/비밀|안녕|진주|jiwon|@|kkkk|hello/,text)
 assert.equal(frames('Error: 비밀\n at walk (blob:https://x/1-2:10:20)\n at blob:https://x/1-2:3:4'),'walk :10:20 < :3:4')
 assert.equal(frames('walk@blob:https://x/1-2:10:20'),'walk :10:20')
})
test('the same fault with other numbers is one line',()=>{
 const note=message=>errorNote({source:'page',message}).key
 assert.equal(note('lost 3 of 9'),note('lost 4 of 12'));assert.notEqual(note('lost'),note('found'))
 // Packed names change with every release; the fault does not.
 assert.equal(note("Cannot access 'Do' before initialization"),note("Cannot access 'e1' before initialization"))
 assert.equal(note('TypeError: e.update is not a function'),note('TypeError: $t.update is not a function'));assert.notEqual(note('e.update is not a function'),note('e.close is not a function'))
})
test('only a cookie signed here, and not expired, opens the admin page',()=>{
 const cookie=opening(key,1800000000000).split(';')[0]
 assert.equal(isAdmin('a=b; '+cookie,key,1800000000001),true)
 for(const [value,k,now] of [[cookie,key,1800000000000+12*3600000],[cookie,'b'.repeat(64),1800000000001],[cookie,undefined,1800000000001],[cookie.replace('=1','=2'),key,1800000000001],[undefined,key,0],['',key,0]])assert.equal(isAdmin(value,k,now),false)
})
test('the sign-in inside Notion only looks, and neither cookie passes for the other',()=>{
 const now=1800000000000,look=openingView(key,now).split(';')[0],own=opening(key,now).split(';')[0]
 assert.match(openingView(key,now),/HttpOnly; Secure; SameSite=None; Partitioned$/);assert.match(opening(key,now),/SameSite=Strict$/)
 assert.equal(isViewer(look,key,now+1),true);assert.equal(isViewer(look,key,now+30*24*3600000),false)
 for(const odd of [look,look.replace('view','admin')])assert.equal(isAdmin(odd,key,now+1),false)
 for(const odd of [own,own.replace('admin','view')])assert.equal(isViewer(odd,key,now+1),false)
 assert.deepEqual(viewable,['overview','tables','rows','log'])
})
test('the page inside Notion asks only for what it may look at',async()=>{
 const page=await notionPage(),asked=new Set([...page.matchAll(/ask\('(\w+)'/g)].map(m=>m[1]))
 assert.deepEqual([...asked].sort(),['log','login','logout','overview','rows','tables']);assert.match(page,/body:JSON\.stringify\(\{op,view:true,/)
 assert.doesNotMatch(page,/\/\*notion\.|innerHTML/);assert.match(page,/get\('board'\)==='pr'/)
 for(const id of ['pullViews','pullList','runList','workCount','workList','workOf'])assert.ok(page.includes(`id="${id}"`),id)
})
test('the PR board stays inside the hourly limit of GitHub and counts only merges into main as releases',async()=>{
 const asked=[],pull=(number,base,merged_at)=>({number,title:'#'+number,html_url:'',head:{sha:'h'+number},base:{ref:base},merge_commit_sha:'m'+number,merged_at,created_at:merged_at??'2026-12-31T03:00:00Z',state:merged_at?'closed':'open'})
 const pulls=[pull(3,'main',null),pull(2,'work/motion-studio','2026-12-31T02:00:00Z'),pull(1,'main','2026-12-31T01:00:00Z')]
 const answer=path=>path.includes('/status')?{sha:'x',statuses:[]}:path.includes('check-runs')?{check_runs:[]}:path.includes('actions/runs')?{workflow_runs:[]}:path.includes('/compare/main...art/')?{commits:['old','new'].map(message=>({parents:[1],html_url:'',commit:{message,committer:{date:'2026-12-31T00:30:00Z'}}}))}:pulls
 const world=vm.createContext({AbortSignal,Date,Error,fetch:async url=>{asked.push(url);return {ok:true,json:async()=>answer(url)}}})
 for(const file of ['release.js','notion/pulls.js'])vm.runInContext(await readFile(new URL('../web/admin/'+file,import.meta.url),'utf8'),world)
 for(let minute=0;minute<60;minute++)await vm.runInContext(`lookBoard(${Date.UTC(2027,0,1)+minute*60000})`,world)
 // One more question an hour draws the merge calendar.
 assert.ok(asked.length>20&&asked.length+1<=60,String(asked.length))
 assert.equal(vm.runInContext('work.last',world),pulls[2].merged_at)
 // Pushed before the last release but not in it: still waiting, newest first.
 assert.equal(vm.runInContext("work.commits.map(c=>c.title).join()",world),'new,old')
 assert.deepEqual([...vm.runInContext('work.pulls.filter(released).map(p=>p.number)',world)],[1])
})
test('other players never reach the password check',async()=>{
 const never=()=>assert.fail('asked the database')
 for(const login of ['yejin','예진',undefined,'x'.repeat(99)])assert.equal(await adminSignIn(key,{login,password:'long-enough-password'},never),401)
 assert.equal(await adminSignIn(key,{login:'지원',password:'long-enough-password'},async()=>({blocked:true})),429)
})
test('a failed note never throws and then keeps quiet for a while',async()=>{
 let calls=0;const down=async()=>{calls++;throw Error('down')}
 assert.equal(await sendNote(key,{},down,1000),false);assert.equal(await sendNote(key,{},down,2000),false);assert.equal(calls,1)
})
test('nothing is put back without the exact words or when the game could not open it',async()=>{
 const good=initialAccountProfile(1),asked=[]
 const rpc=state=>async(name,body)=>{asked.push(name);return name==='act'?{ok:true,docs:1,body}:{docs:[{id:'e/healing/jinju',revision:3,state}]}}
 const target={backup:1,world:'healing',account:'jinju',phrase:'힐링 월드 진주'}
 assert.equal((await restore(key,{...target,phrase:'힐링 월드'},rpc(good))).code,400);assert.deepEqual(asked,[])
 assert.equal((await restore(key,target,rpc({broken:true}))).code,422);assert.ok(!asked.includes('act'))
 assert.equal((await restore(key,target,rpc(good))).code,200);assert.ok(asked.includes('act'))
})
test('the page calls things fine only when they are',async()=>{
 const context=vm.createContext({Intl,Date,Math});vm.runInContext((await Promise.all(['words','judge'].map(n=>readFile(new URL(`../web/admin/${n}.js`,import.meta.url),'utf8')))).join('')+';globalThis.judge=judge',context)
 const now=Date.now(),iso=new Date(now).toISOString(),fine={storage:'ok',realtime:true,errors:[],database:1e6,ms:100,people:[{saved:iso}],backups:[{at:iso}]}
 const live={sha:'abcdef1234',vercel:'success',checks:[{name:'자동 검사',level:'good'}]},level=(change,doors=[],release=live)=>context.judge({build:'abcdef1',...fine,...change},doors,now,release).level
 assert.equal(level({}),'good')
 assert.equal(level({backups:[]}),'warn');assert.equal(level({errors:[{last_at:iso,resolved_at:null}]}),'warn');assert.equal(level({database:450*1048576}),'warn');assert.equal(level({storage:'setup'}),'warn')
 assert.equal(level({storage:'down'}),'bad');assert.equal(level({realtime:false}),'bad');assert.equal(level({},[{name:'저장',ok:false}]),'bad')
 // The release: silence from GitHub is not a fault, a failed or unfinished release is said out loud.
 assert.equal(level({},[],undefined),'good');assert.equal(level({},[],{...live,vercel:'failure'}),'bad');assert.equal(level({},[],{...live,vercel:'pending'}),'warn')
 assert.equal(level({build:'0000000'}),'warn');for(const [change,want] of [[{},'unknown'],[{vercel:'pending'},'unknown'],[{vercel:'failure'},'bad']])assert.equal(context.judge({build:'abcdef1',...fine},[],now,{...live,...change,stale:true}).ship.level,want);assert.equal(level({},[],{...live,checks:[{name:'자동 검사',level:'bad'}]}),'bad');assert.equal(level({},[],{...live,checks:[{name:'자동 검사',level:'warn'}]}),'warn')
})
test('a report is kept in its own words, under the sender the sign-in names, or not at all',async()=>{
 const asked=[],rpc=async(name,body)=>{asked.push(body);return {ok:asked.length<2}},member={account:'jinju',world:'healing'},body={part:'move',message:'  걸을 수\u0007 없어요\r\n\n\n\n정말 ',place:'꾸익섬\n3, 4',account:'jiwon'}
 assert.equal((await sendBug(key,member,body,{},rpc)).code,200)
 assert.equal(asked[0].arg.message,'걸을 수  없어요\n\n정말');assert.equal(asked[0].arg.place,'꾸익섬 3, 4');assert.equal(asked[0].arg.account,'jinju')
 assert.equal((await sendBug(key,member,body,{},rpc)).code,429)
 for(const bad of [{},{...body,part:'toString'},{...body,message:' '},{...body,message:'가'.repeat(501)}])assert.equal((await sendBug(key,member,bad,{},rpc)).code,400)
 for(const bad of [{id:0,state:'new'},{id:1,state:'toString'},{id:'1',state:'new'}])assert.equal((await bugState(key,bad,rpc)).code,400)
 assert.equal(asked.length,2)
})
test('a save is changed only where a value of the same kind already is',()=>{
 const state={home:{miles:5,axe:false,list:[1,2]}},one=(path,value)=>applyChanges(state,[{path,value}])
 assert.equal(one(['home','miles'],9).home.miles,9);assert.equal(state.home.miles,5);assert.equal(one(['home','list','1'],7).home.list[1],7)
 for(const [path,value] of [[['home','miles'],'9'],[['home','miles'],Infinity],[['home'],1],[['home','new'],1],[['__proto__','x'],1],[['constructor','name'],'x'],[[],1],['home',1]])assert.equal(one(path,value),null,JSON.stringify(path))
 assert.equal(applyChanges(state,[]),null)
})
test('starting over asks for the exact words before anything is touched',async()=>{
 const never=()=>assert.fail('asked the database')
 for(const phrase of [undefined,'','진주','힐링 월드 경민'])assert.equal((await manage.reset(key,{id:'e/healing/jinju',revision:1,phrase},never)).code,400)
})
test('the deployment stays within the twelve functions of the free plan',async()=>{
 const {readdir}=await import('node:fs/promises'),{rewrites}=JSON.parse(await readFile(new URL('../vercel.json',import.meta.url),'utf8'))
 assert.ok((await readdir(new URL('../api/',import.meta.url))).length<=12)
 for(const source of ['/admin','/api/admin'])assert.equal(rewrites.find(r=>r.source===source)?.destination,'/api/world?admin=1')
 assert.equal(rewrites.find(r=>r.source==='/admin/notion')?.destination,'/api/world?admin=notion')
})
test('nothing but the empty page answers without the owner\'s cookie',async()=>{
 const before={env:process.env.VERCEL_ENV,pass:process.env.ISLAND_PASS,save:process.env.ISLAND_SAVE_KEY},send=globalThis.fetch
 Object.assign(process.env,{VERCEL_ENV:'production',ISLAND_PASS:'0123456789abcdef',ISLAND_SAVE_KEY:key})
 globalThis.fetch=()=>assert.fail('asked the database')
 try{
  const {default:world}=await import('../api/world.js')
  for(const op of ['overview','backup','resolve','download','restore','tables','rows','doc','log','edit','reset','undo','kick','unlock','bug-state','unknown'])for(const cookie of [undefined,'__Host-island-admin=1','__Host-island-view=1'])for(const authorization of [undefined,'Bearer x'])for(const view of [{},{view:true}]){
   const res={code:0,setHeader(){},status(n){this.code=n;return this},end(v){this.body=v}}
   await world({method:'POST',query:{admin:'1'},headers:{'content-type':'application/json',cookie,authorization,host:'island.test',origin:'https://island.test'},body:{op,...view}},res)
   assert.equal(res.code,401,op);assert.equal(res.body,undefined)
  }
 }finally{globalThis.fetch=send;for(const [name,value] of [['VERCEL_ENV',before.env],['ISLAND_PASS',before.pass],['ISLAND_SAVE_KEY',before.save]])if(value===undefined)delete process.env[name];else process.env[name]=value}
})
