import test from 'node:test'
import assert from 'node:assert/strict'
import {scryptSync} from 'node:crypto'
import {mkdtemp,mkdir,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {fourWorlds} from '../src/world/four-worlds.js'
import {oldRows,passwords,run,saveKeyHex} from '../tools/four-worlds/scenario.mjs'
import {installSql,readSchema} from '../tools/four-worlds/install.mjs'
import {firstSaves} from '../server/four-worlds/entry.js'

// The behaviour of schema.sql without a database. tools/four-worlds/check.mjs
// runs the identical story on the real SQL before a release.
function database(){
 const docs=new Map(),sessions=new Map(),tries=new Map(),old=oldRows()
 const people=new Map(Object.entries(passwords).map(([a,p])=>[a,{salt:'ab'.repeat(16),hash:scryptSync(p,Buffer.from('ab'.repeat(16),'hex'),64,{N:16384,r:8,p:1}).toString('hex')}]))
 const at=id=>docs.get(id)??{revision:0,state:null}
 const rpc={
  island_profile_v1:b=>structuredClone(old[b.player]),
  island_four_ready_v1:()=>({version:1,members:Object.fromEntries(Object.entries(fourWorlds).map(([id,w])=>[id,w.members]))}),
  island_four_login_v1({login_id,world_id}){
   const seat=fourWorlds[world_id].members.indexOf(login_id);if(seat<0)return {account:null}
   tries.set(login_id,(tries.get(login_id)??0)+1)
   return tries.get(login_id)>20?{blocked:true}:{account:login_id,seat,...people.get(login_id)}
  },
  island_four_enter_v1(b){tries.delete(b.member_account);sessions.set(b.member_account,b.world_id+b.session_id);return {ok:true}},
  island_four_docs_v1(b){
   if(sessions.get(b.member_account)!==b.world_id+b.session_id)return {error:'session'}
   const own=['a/'+b.member_account,'e/'+b.world_id+'/'+b.member_account]
   for(const w of b.writes)assert.ok(own.includes(w.id)||w.id.startsWith('w/'+b.world_id+'/'),w.id)
   if(b.writes.some(w=>at(w.id).revision!==w.expected))return {conflict:true}
   for(const w of b.writes)docs.set(w.id,{revision:w.expected+1,state:structuredClone(w.state)})
   return {docs:Object.fromEntries(b.reads.map(r=>{
    assert.ok(r.id===own[0]||new RegExp('^[ew]/'+b.world_id+'/').test(r.id),r.id)
    const d=structuredClone(at(r.id));if(r.peek)delete d.state
    if(r.path)d.state=r.path.reduce((v,k)=>v?.[k],d.state)??null
    return [r.id,d]
   }))}
  }
 }
 return {docs,call:async(url,{body})=>{await new Promise(setImmediate);const name=String(url).split('/').at(-1),v=rpc[name](JSON.parse(body));return {ok:true,json:async()=>v}}}
}

test('four worlds: sign-in, saves, farm, monsters, mail and re-entry through the real handlers',async()=>{
 const dir=await mkdtemp(tmpdir()+'/four-worlds-');await mkdir(dir+'/private');await writeFile(dir+'/private/game.txt','game')
 const db=database(),before=globalThis.fetch,home=process.cwd(),sql=installSql(await readSchema(),[{account:'jiwon',password:'only-for-this-test'}])
 assert.ok(!sql.includes('only-for-this-test'))
 process.chdir(dir);Object.assign(process.env,{VERCEL_ENV:'production',ISLAND_PASS:'0123456789abcdef',ISLAND_SAVE_KEY:saveKeyHex});globalThis.fetch=db.call
 try{await run('game')}finally{globalThis.fetch=before;process.chdir(home)}
})

test('an unreadable old save postpones the first sign-in instead of losing the clothes',async()=>{
 let writes=0
 const rpc=async(_,b)=>{writes+=b.writes.length;return {docs:Object.fromEntries(b.reads.map(r=>[r.id,{revision:0}]))}}
 const member={four:true,world:'dkrc',role:0,account:'jiwon',session:'11111111-1111-4111-8111-111111111111'}
 await assert.rejects(firstSaves(saveKeyHex,member,rpc,async()=>{throw Error('offline')}))
 assert.equal(writes,0)
})
