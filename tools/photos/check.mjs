// The album's real SQL and handler, no network: PGLITE=<path to pglite/dist/index.js> node tools/photos/check.mjs
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {localDatabase} from '../four-worlds/local-db.mjs'
import {saveKeyHex} from '../four-worlds/scenario.mjs'
import {saveKey} from '../../server/profile-token.js'
import {issueFour} from '../../server/four-worlds/token.js'
import {emptyDecor,photoLimits} from '../../src/world/photos/album.js'
import handler from '../../server/photos/handler.js'
const {db}=await localDatabase(),schema=await readFile(new URL('./schema.sql',import.meta.url),'utf8')
const tokens={}
await db.exec('reset role')
const scope=(await db.query("select island_four.scope_of($1) as s",[saveKeyHex])).rows[0].s
// One sign-in per person: entering another world ends the last one.
async function enter(account,world){
 const session=randomUUID();await db.exec('reset role')
 await db.query('insert into island_four.sessions(scope,world,account,session) values($1,$2,$3,$4) on conflict(scope,account) do update set world=excluded.world,session=excluded.session',[scope,world,account,session])
 await db.exec('set role anon');tokens[account+'/'+world]=issueFour(saveKey(),{world,account,session})
}
await enter('jiwon','dkrc');await enter('yejin','dkrc')
await db.exec('set role anon')
async function ask(who,body){
 let code=200,text='';const res={setHeader(){},status(n){code=n;return res},end(t=''){text=t}}
 await handler({method:'POST',headers:{authorization:'Bearer '+(tokens[who]??who)},body},res)
 return {...(text?JSON.parse(text):{}),code}
}
const image='/9j/'+'A'.repeat(200),thumb='/9j/'+'B'.repeat(200),photo=id=>({op:'add',id,taken:Date.now(),place:'home',image,thumb})
const {album:photoLimit,wall:hungLimit}=photoLimits(5),me='jiwon/dkrc',friend='yejin/dkrc',elsewhere='jiwon/healing',ids=Array.from({length:photoLimit+1},()=>randomUUID())
assert.deepEqual(await ask(me,{op:'list'}),{code:200,ready:false},'before the table exists photos stay on the device')
await db.exec('reset role');for(let i=0;i<2;i++)assert.equal(Number((await db.exec(schema)).at(-1).rows[0].photos_ready),1);await db.exec('set role anon')
for(const id of ids.slice(0,-1))assert.equal((await ask(me,photo(id))).ok,true)
assert.equal((await ask(me,photo(ids[0]))).ok,true,'sending one again changes nothing')
assert.equal((await ask(me,photo(ids.at(-1)))).refused,'full')
assert.equal((await ask(me,{op:'list'})).photos.length,photoLimit)
const decor={...emptyDecor(),frame:1,marks:[[0,500,500,200,0]]}
assert.equal((await ask(me,{op:'edit',id:ids[0],decor,thumb})).ok,true)
assert.equal((await ask(friend,{op:'image',id:ids[0]})).refused,'missing','a photo is private until it is hung')
assert.equal((await ask(friend,{op:'edit',id:ids[0],decor,thumb})).refused,'missing')
assert.equal((await ask(friend,{op:'remove',id:ids[0]})).refused,'missing')
for(const id of ids.slice(0,hungLimit))assert.equal((await ask(me,{op:'hang',id,on:true})).ok,true)
assert.equal((await ask(me,{op:'hang',id:ids[hungLimit],on:true})).refused,'wall')
const wall=(await ask(friend,{op:'wall'})).photos
assert.equal(wall.length,hungLimit);assert.deepEqual(wall.find(p=>p.id===ids[0]).decor,decor);assert.equal((await ask(friend,{op:'image',id:ids[0]})).image,image)
const small=await ask(friend,{op:'thumbs',ids:[ids[0],ids[hungLimit]]})
assert.deepEqual(small.thumbs,[{id:ids[0],thumb}],'small pictures only of what hangs on the wall')
const rev=wall.find(p=>p.id===ids[0]).rev;assert.ok(Number.isSafeInteger(rev));await ask(me,{op:'edit',id:ids[0],decor,thumb});assert.notEqual((await ask(friend,{op:'wall'})).photos.find(p=>p.id===ids[0]).rev,rev)
await enter('jiwon','healing');assert.equal((await ask(me,{op:'list'})).code,409)
for(const op of ['list','wall'])assert.equal((await ask(elsewhere,{op})).photos.length,0,'each world has its own album')
// The world of two keeps and hangs more.
const pair=photoLimits(2),both='jiwon/boksul',own=Array.from({length:pair.album+1},()=>randomUUID());await enter('jiwon','boksul')
for(const id of own.slice(0,-1))assert.equal((await ask(both,photo(id))).ok,true)
assert.equal((await ask(both,photo(own.at(-1)))).refused,'full')
for(const id of own.slice(0,pair.wall))assert.equal((await ask(both,{op:'hang',id,on:true})).ok,true)
assert.equal((await ask(both,{op:'hang',id:own[pair.wall],on:true})).refused,'wall')
await enter('jiwon','dkrc')
await ask(me,{op:'home',id:ids[1],on:true});await ask(me,{op:'home',id:ids[2],on:true})
assert.deepEqual((await ask(me,{op:'list'})).photos.filter(p=>p.home).map(p=>p.id),[ids[2]])
assert.equal((await ask(me,{op:'remove',id:ids[2]})).ok,true);assert.equal((await ask(me,{op:'list'})).photos.length,photoLimit-1)
assert.equal((await ask(me,{op:'list',account:'yejin'})).code,400);assert.equal((await ask('nobody',{op:'list'})).code,401)
await assert.rejects(db.query('select * from island_four.photos'),/permission denied/)
await db.exec('reset role;delete from island_four.sessions;set role anon');assert.equal((await ask(me,{op:'list'})).code,409)
console.log('PASS: album limits, privacy, worlds, repeats and an ended session on the real SQL')
