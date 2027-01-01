// Real SQL, real handlers, no network: PGLITE=<path to pglite/dist/index.js> node --experimental-strip-types tools/admin/check.mjs
// With SERVE=<port> it stays open so the page can be looked at.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {localDatabase,pretendGame} from '../four-worlds/local-db.mjs'
import {passwords} from '../four-worlds/scenario.mjs'
import {manageStory} from './manage-story.mjs'
import {bugsStory} from './bugs-story.mjs'
globalThis.WebSocket=class{constructor(){setTimeout(()=>this.onopen?.())}close(){}}
const [base,more,bugs]=await Promise.all(['schema','manage','bugs'].map(n=>readFile(new URL('./'+n+'.sql',import.meta.url),'utf8'))),sql=base+more+bugs,built=['admin.html','admin-notion.html'],pages=await Promise.all(built.map(n=>readFile(new URL('../../private/'+n,import.meta.url),'utf8')))
const {db}=await localDatabase()
await pretendGame('game');for(const [i,name] of built.entries())await (await import('node:fs/promises')).writeFile('private/'+name,pages[i])
const api=Object.fromEntries(await Promise.all(['game','world','profile','garden','cards','islands'].map(async n=>[n,(await import('../../api/'+n+'.js')).default])))
export async function call(name,body,{token,cookie,headers={},method='POST',view='1'}={}){
 const res={code:0,headers:{},setHeader(k,v){this.headers[k]=v},removeHeader(k){delete this.headers[k]},status(n){this.code=n;return this},end(v){this.body=v}}
 const admin=name==='admin'
 await api[admin?'world':name]({method,body,query:admin?{admin:view}:{},headers:{'content-type':'application/json','user-agent':'iPhone Mobile',...(token?{authorization:'Bearer '+token}:{}),...(cookie?{cookie}:{}),...headers}},res)
 return {...res,json:()=>JSON.parse(res.body)}
}
const enter=async(world,login)=>{const r=await call('game',{login,password:passwords[login]},{headers:{'x-island-world':world}});assert.equal(r.code,200);return r.headers['X-Island-Profile']}
const load=async token=>(await call('profile',{op:'load'},{token})).json()
const save=(token,p)=>call('profile',{op:'save',revision:p.revision,state:p.state},{token})
const signIn=(login,password)=>call('admin',{op:'login',login,password})

// Before the install the game is untouched and the page says what is missing.
let mine=await enter('dkrc','jiwon')
assert.equal((await call('world',{op:'renew'},{token:mine})).code,200)
let opened=await signIn('지원',passwords.jiwon);assert.equal(opened.code,200)
let cookie=opened.headers['Set-Cookie'];assert.match(cookie,/HttpOnly; Secure; SameSite=Strict/);cookie=cookie.split(';')[0]
const own=(op,more={})=>call('admin',{op,...more},{cookie})
assert.equal((await own('overview')).json().storage,'setup')
assert.equal((await own('backup')).code,501)
// The first version alone: the page works, and only the new screens ask for the rest.
await db.exec('reset role');await db.exec(base);await db.exec('set role anon')
assert.equal((await own('overview')).json().storage,'ok')
for(const [op,more] of [['bug-state',{id:1,state:'fixed'}],['tables'],['rows',{table:'docs'}],['log'],['doc',{id:'e/dkrc/jiwon'}],['kick',{account:'jiwon'}]])assert.equal((await own(op,more)).code,501,op)
await db.exec('reset role');await db.exec(sql);const shown=await db.exec(sql);assert.equal(Number(shown.at(-1).rows[0].tables),8);await db.exec('set role anon')
// The page inside Notion: its own cookie, looking only, and asked only by our own page.
const site={host:'island.test',origin:'https://island.test'},look=(op,more={},headers=site,carry=viewCookie)=>call('admin',{op,view:true,...more},{cookie:carry,headers})
let viewCookie
assert.equal((await look('login',{login:'jiwon',password:passwords.jiwon},{host:'island.test',origin:'https://app.notion.com'})).code,403)
assert.equal((await look('login',{login:'yejin',password:passwords.yejin})).code,401)
const looked=await look('login',{login:'jiwon',password:passwords.jiwon});assert.equal(looked.code,200)
viewCookie=looked.headers['Set-Cookie'];assert.match(viewCookie,/^__Host-island-view=.*HttpOnly; Secure; SameSite=None; Partitioned$/);viewCookie=viewCookie.split(';')[0]
for(const [op,more] of [['overview'],['tables'],['rows',{table:'docs'}],['log']])assert.equal((await look(op,more)).code,200,op)
for(const op of ['backup','resolve','download','restore','doc','edit','reset','undo','kick','unlock','bug-state','constructor'])assert.equal((await look(op)).code,401,op)
for(const op of ['overview','log','edit'])for(const carry of [viewCookie,viewCookie.replace('view','admin')])assert.equal((await call('admin',{op},{cookie:carry})).code,401,op)
assert.equal((await look('overview',{},site,cookie)).code,401);assert.equal((await look('overview',{},site,cookie.replace('admin','view'))).code,401)
for(const origin of [undefined,'null','https://app.notion.com'])assert.equal((await look('overview',{},{host:'island.test',origin})).code,403)
const later=Date.now()+61000,clock=Date.now;Date.now=()=>later

// Only the owner, only with a cookie this server signed.
for(const [login,password] of [['yejin',passwords.yejin],['jiwon',passwords.yejin],['jiwon','x'],[7,passwords.jiwon],['jiwon',null]])assert.equal((await signIn(login,password)).code,401)
for(const op of ['overview','backup','resolve','download','restore','tables','rows','doc','log','edit','reset','undo','kick','unlock','bug-state'])for(const odd of [undefined,cookie.slice(0,-1)+'_',cookie.replace(/=\d/,'=9'),'__Host-island-admin='+mine]){
 const r=await call('admin',{op},{cookie:odd,token:mine});assert.equal(r.code,401,op);assert.equal(r.body,undefined)
}
assert.equal((await own('constructor')).code,400);assert.equal((await call('admin',{op:'overview'},{cookie,headers:{'content-type':'text/plain'}})).code,415)

// Presence, entries, and the day's first backup.
assert.equal((await call('world',{op:'renew'},{token:mine})).code,200)
const guest=await enter('dkrc','seoyeon');await call('world',{op:'renew'},{token:guest})
assert.equal((await call('game',{login:'seoyeon',password:'wrong-password-12345'},{headers:{'x-island-world':'dkrc'}})).code,401)
assert.equal((await call('game',{login:'mypassword-typed-here',password:'wrong-password-12345'},{headers:{'x-island-world':'dkrc'}})).code,401)
let all=(await own('overview')).json()
assert.deepEqual(all.people.filter(p=>p.online).map(p=>p.account),['jiwon','seoyeon']);assert.equal(all.people.length,15)
assert.equal(all.backups.filter(b=>b.kind==='auto').length,1);assert.ok(!JSON.stringify(all.events).includes('mypassword'))
assert.ok(all.events.some(e=>e.kind==='denied'&&e.account==='seoyeon'))
// A second sign-in replaces the first, which no longer counts as present.
const moved=await enter('boksul','jiwon');assert.equal((await call('world',{op:'renew'},{token:mine})).code,409)
all=(await own('overview')).json();assert.ok(!all.people.some(p=>p.account==='jiwon'&&p.online))
await call('world',{op:'renew'},{token:moved})

// Reports: scrubbed, grouped, limited, and readable by nobody else.
const report=(message,token=guest,stack='Error: x\n at drawFish (blob:https://x/3f0c-1:12:345)')=>call('admin',{op:'report',message,stack,build:'abc1234'},{token})
assert.equal((await report('x',null)).code,401)
assert.equal((await report('Unexpected token, "비밀 이야기 hello" is not valid JSON 안녕 '+'k'.repeat(40))).code,200)
for(let i=0;i<70;i++)await report('Cannot read properties of undefined (reading \'x'+i+'\')')
all=(await own('overview')).json();assert.equal(all.errors.length,2)
const text=JSON.stringify(all);for(const hidden of ['비밀','hello','안녕','kkkk',passwords.jiwon,'salt','"hash'])assert.ok(!text.includes(hidden),hidden)
const often=all.errors.find(e=>e.message.startsWith('Cannot'));assert.equal(often.times,59);assert.equal(often.place,'drawFish :12:345')
// The player's card names the same number, and only for what was really noted.
const numbered=await report('lost 1 of 2',mine);assert.equal(numbered.code,200);assert.ok((await own('overview')).json().errors.some(e=>e.key.slice(0,4).toUpperCase()===numbered.json().code));assert.equal((await report('once more')).code,204)
assert.equal((await own('resolve',{key:often.key})).json().ok,true)
assert.ok((await own('overview')).json().errors.find(e=>e.key===often.key).resolved_at)

// A backup, a loss, and the way back.
const sky=await enter('healing','jinju');let kept=await load(sky);kept.state.home.miles=4321;assert.equal((await save(sky,kept)).code,200)
await call('profile',{op:'villageSend',id:'0'.repeat(8)+'-0000-4000-8000-'+'0'.repeat(12),to:0,text:'우리끼리 편지'},{token:sky})
const {backup}=(await own('backup')).json();assert.ok(backup>0)
let lost=await load(sky);lost.state.home.miles=1;assert.equal((await save(sky,lost)).code,200)
const other=await enter('healing','kyungmin'),theirs=await load(other)
const target={backup,world:'healing',account:'jinju'}
for(const bad of [{...target},{...target,phrase:'힐링 월드'},{...target,account:'seoyeon',phrase:'힐링 월드 서연'},{...target,backup:'1',phrase:'힐링 월드 진주'}])assert.equal((await own('restore',bad)).code,400)
assert.equal((await own('restore',{...target,backup:9999,phrase:'힐링 월드 진주'})).code,404)
const back=await own('restore',{...target,phrase:'힐링 월드 진주'});assert.equal(back.code,200);assert.equal(back.json().docs,1)
const late=await load(other);assert.deepEqual(late,theirs)
assert.equal((await save(sky,{revision:3,state:lost.state})).code,409)
const again=await load(await enter('healing','jinju'));assert.equal(again.state.home.miles,4321);assert.equal(again.revision,4)
assert.equal((await own('restore',{backup,world:'healing',phrase:'힐링 월드'})).code,200)
assert.equal((await call('profile',{op:'load'},{token:other})).code,409)
// The file holds every save, and no letters.
const docs=[];for(let after='';after!==null;){const part=(await own('download',{backup,after})).json();docs.push(...part.docs);after=part.next}
assert.ok(docs.some(d=>d.id==='e/healing/jinju'&&d.state.home.miles===4321));assert.ok(!JSON.stringify(docs).includes('편지'))
// Old copies are cleared, kind by kind.
for(let i=0;i<12;i++)await own('backup')
all=(await own('overview')).json();assert.equal(all.backups.filter(b=>b.kind==='manual').length,10);assert.equal(all.backups.filter(b=>b.kind==='before').length,2)
// The oldest safety copy can still be put back, though making a new one clears it away.
for(let i=0;i<8;i++)await own('restore',{...target,backup:all.backups[0].id,phrase:'힐링 월드 진주'})
const copies=(await own('overview')).json().backups.filter(b=>b.kind==='before');assert.equal(copies.length,10)
const oldest=await own('restore',{...target,backup:copies.at(-1).id,phrase:'힐링 월드 진주'});assert.equal(oldest.code,200);assert.equal(oldest.json().docs,1)
await manageStory({own,enter,load,save,call,db,assert,passwords})
await bugsStory({own,enter,call,assert})
// The public key opens none of it.
for(const q of ['select * from island_admin.backup_docs','select * from island_admin.errors',"select island_admin.copy_all('production','manual')","select public.island_admin_overview_v1('x')","select public.island_admin_act_v1('x','backup','{}')","select * from island_admin.changes","select island_admin.shelf('docs')","select public.island_admin_rows_v1('x','docs','',0)","select public.island_admin_change_v1('x','kick','{}')","select * from island_admin.reports","select public.island_admin_bug_v1('x','mine','{}')"])await assert.rejects(db.query(q),q)
const shell=await call('admin',undefined,{method:'GET'});assert.equal(shell.code,200);assert.match(shell.headers['Content-Security-Policy'],/default-src 'none'/);assert.ok(!shell.body.includes('{{'));assert.match(shell.headers['Content-Security-Policy'],/frame-ancestors 'none'$/);
const framed=await call('admin',undefined,{method:'GET',view:'notion'});assert.equal(framed.code,200);assert.ok(!/ask\('(?!login|logout|overview|tables|rows|log')/.test(framed.body),'the view carries no changing request');assert.match(framed.headers['Content-Security-Policy'],/frame-ancestors https:\/\/app\.notion\.com https:\/\/www\.notion\.so https:\/\/notion\.so$/)
Date.now=clock
console.log('PASS: owner only, presence, reports, backup, restore, database view, log, changes and bug box on the real SQL')
if(process.env.SERVE){
 const {createServer}=await import('node:http')
 createServer((req,res)=>{
  let raw='';req.on('data',c=>{raw+=c}).on('end',async()=>{
   const url=new URL(req.url,'http://localhost'),inNotion=url.pathname==='/admin/notion',admin=inNotion||/^(\/api)?\/admin$/.test(url.pathname),name=admin?'world':url.pathname.slice(5)
   if(url.pathname==='/')return res.end()
   if(!api[name]){res.statusCode=404;return res.end()}
   res.status=n=>{res.statusCode=n;return res};req.query=admin?{admin:inNotion?'notion':'1'}:Object.fromEntries(url.searchParams);req.body=raw
   await api[name](req,res)
  })
 }).listen(Number(process.env.SERVE),()=>console.log('http://localhost:'+process.env.SERVE+'/admin'))
}
