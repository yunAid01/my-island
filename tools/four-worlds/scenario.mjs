// The same story runs against the real SQL (check.mjs) and against a small
// in-memory copy of it (tests): every request goes through the real handlers.
import {sharedFarm} from './shared-farm-scenario.mjs'
import assert from 'node:assert/strict'
import {fourWorlds,memberNames} from '../../src/world/accounts/four-worlds.js'
import {initialAccountProfile} from '../../server/account-profile-fields.js'
import {pack} from '../../server/village-rows.js'
import {islandStory} from './island-life.mjs'
import {presentStory} from './present-life.mjs'
export const saveKeyHex='a'.repeat(64)
export const passwords=Object.fromEntries(Object.keys(memberNames).map(a=>[a,'test-only-'+a+'-0123456789']))
// Old island: 윤꾸익 and 효선 share row 0, 박꾸익 and 혜린 row 1.
export function oldRows(){
 const save=(slot,owned,extra={})=>{const p=initialAccountProfile(slot);p.home.miles=987654;p.wardrobe={owned,wearing:owned.at(-1)};return Object.assign(p,extra)}
 const row=(slot,owner,visitor)=>({revision:7,state:pack(slot,{owner:{revision:7,state:owner},visitor:{revision:3,state:visitor},letters:[],farm:null},7)})
 return [row(0,save(0,[0,5,9],{boksul:'pajamas',petOutfits:{tiger:'star'}}),save(0,[0,11])),row(1,save(1,[0,7]),save(1,[0,13]))]
}
async function handlers(){
 const names=['game','world','profile','garden','hunt','cards','personal-farm']
 return Object.fromEntries(await Promise.all(names.map(async n=>[n,(await import('../../api/'+n+'.js')).default])))
}
export async function run(gameText){
 const api=await handlers()
 async function call(name,body,{token,headers={},method='POST'}={}){
  const res={code:0,headers:{},setHeader(k,v){this.headers[k]=v},removeHeader(k){delete this.headers[k]},status(n){this.code=n;return this},end(v){this.body=v}}
  await api[name]({method,body,headers:{'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{}),...headers}},res)
  return {...res,json:()=>JSON.parse(res.body)}
 }
 const enter=(world,login,password=passwords[login])=>call('game',{login,password},{headers:{'x-island-world':world}})
 const join=async(world,login)=>{
  const r=await enter(world,login);assert.equal(r.code,200,world+' '+login)
  assert.equal(String(r.body),gameText);assert.equal(Number(r.headers['X-Island-Role']),fourWorlds[world].members.indexOf(login))
  return {token:r.headers['X-Island-Profile'],room:r.headers['X-Island-Room']}
 }
 const load=async t=>{const r=await call('profile',{op:'load'},{token:t.token});assert.equal(r.code,200);return r.json()}
 const save=(t,p)=>call('profile',{op:'save',revision:p.revision,state:p.state},{token:t.token})
 const ready=(await call('world',undefined,{method:'GET'})).json()
 assert.deepEqual(ready.four.worlds.map(w=>w.seats),[5,4,4,2])

 // Sign-in: wrong password, unknown name, and a world that is not yours look alike.
 assert.equal((await enter('dkrc','jiwon','wrong-password-123456')).code,401)
 assert.equal((await enter('dkrc','nobody','wrong-password-123456')).code,401)
 assert.equal((await enter('boksul','jinju')).code,401)
 assert.equal((await enter('dkrc','hyerin')).code,401)

 // A person's own name is the same account as the English id, however a phone
 // types it, and opens no other world or person.
 const names={지원:'jiwon',예진:'yejin',서연:'seoyeon',범진:'beomjin',태영:'taeyoung',효선:'hyoseon',혜린:'hyerin',경민:'kyungmin',진주:'jinju'}
 assert.deepEqual(Object.values(names).sort(),Object.keys(passwords).sort())
 for(const [name,account] of Object.entries(names)){
  const own=Object.keys(fourWorlds).find(w=>fourWorlds[w].members.includes(account))
  for(const typed of [name,' '+name.normalize('NFD')+' ',account.toUpperCase()]){
   const r=await enter(own,typed,passwords[account])
   assert.equal(r.code,200,typed);assert.equal(r.headers['X-Island-Account'],account)
  }
 }
 assert.equal((await enter('dkrc','지원',passwords.yejin)).code,401)
 assert.equal((await enter('boksul','진주',passwords.jinju)).code,401)
 for(const odd of ['없는이름','__proto__','constructor','지'.repeat(65),''])assert.equal((await enter('dkrc',odd,'wrong-password-123456')).code,401)

 // Everybody starts new in every world: 2,000 miles, and no old clothes, pets or money.
 const rooms=new Set()
 for(const [world,{members}] of Object.entries(fourWorlds)){
  const seats=await Promise.all(members.map(m=>join(world,m)))
  assert.equal(new Set(seats.map(s=>s.room)).size,1);rooms.add(seats[0].room)
  for(const [i,m] of members.entries()){
   const p=await load(seats[i])
   assert.equal(p.state.home.miles,2000,m);assert.equal(p.state.post,undefined)
   for(const k of ['wardrobe','petOutfits','boksul'])assert.equal(p.state[k],undefined,world+' '+m+' '+k)
   assert.equal(p.revision,1)
  }
 }
 assert.equal(rooms.size,4)

 // Nothing follows the person: whatever happens in one world, the other is
 // exactly as it was, also with things standing on the very same spot.
 const before=await join('boksul','jiwon'),untouched=await load(before)
 let home=await join('dkrc','jiwon'),mine=await load(home)
 mine.state.home.miles-=500;mine.state.home.wood=9;mine.state.home.built=true;mine.state.home.levels=[2,0];mine.state.home.can=true;mine.state.home.decor=[['bench',10,12,1],['light',-140,110,0],['fir']];mine.state.home.forage={flower:4,mushroom:0,timber:Array(8).fill(0),picked:{}};
 mine.state.quests=[{from:1,accepted:1,kind:5,topic:2,base:3,done:false}];mine.state.home.cut[3]=77;mine.state.spot={zone:'sky',seed:0,x:1,z:2,yaw:0}
 mine.state.wardrobe={owned:[0,5],wearing:5};mine.state.petOutfits={tiger:'star'};mine.state.boksul='pajamas';mine.state.tool='sword'
 const kept=structuredClone(mine.state)
 assert.equal((await save(home,mine)).code,200)
 assert.equal((await save(home,mine)).code,409)
 const away=await join('boksul','jiwon'),there=await load(away)
 assert.deepEqual(there,untouched)
 there.state.home.miles=7;there.state.home.decor=[['fishtub',10,12,0]]
 assert.equal((await save(away,there)).code,200)
 // The first device is told that the account moved, and can no longer save.
 for(const [name,body] of [['profile',{op:'load'}],['world',{op:'renew'}],['garden',{op:'read'}],['hunt',{op:'read'}],['cards',{op:'read'}],['personal-farm',{op:'personal'}]]){
  const r=await call(name,body,{token:home.token})
  if(name==='cards'&&r.code===400)continue
  assert.equal(r.code,409,name);assert.deepEqual(r.json(),{code:'session'},name)
 }
 assert.equal((await call('world',{op:'renew'},{token:away.token})).code,200)
 assert.equal((await call('profile',{op:'load'},{token:away.token.replace('.boksul.','.dkrc.')})).code,401)
 home=await join('dkrc','jiwon');mine=await load(home)
 assert.deepEqual(mine.state,kept);assert.equal(mine.revision,2)

 await islandStory({join,load,save});home=await join('dkrc','jiwon')

 // Farm: five people at the shared field, one harvest each at most per crop.
 const five=[home,...await Promise.all(fourWorlds.dkrc.members.slice(1).map(m=>join('dkrc',m)))]
 const beds=Array.from({length:4},()=>({dug:false,crop:-1,watered:-1})),farm=(t,b)=>call('garden',b,{token:t.token}).then(r=>{assert.equal(r.code,200);return r.json()})
 await Promise.all(five.map(t=>farm(t,{op:'seed',plots:beds})))
 const dug=await Promise.all(five.map(t=>farm(t,{op:'dig',index:2,crop:0,expected:beds[2]})))
 assert.equal(dug.filter(r=>r.changed).length,1)
 assert.equal((await farm(five[4],{op:'read'})).plots[2].dug,true)
 const other=await join('healing','jinju')
 assert.equal((await farm(other,{op:'read'})).plots,null)
 await sharedFarm(call,five,other)

 // Own fields are visible to neighbours in the same world only.
 const fields=await call('personal-farm',{op:'personal'},{token:five[4].token})
 assert.equal(fields.code,200);assert.deepEqual(fields.json().fields.map(f=>f.seat),[0,1,2,3,4])

 // Letters and gifts, seat 4 included.
 const id='11111111-1111-4111-8111-111111111111'
 assert.equal((await call('profile',{op:'villageSend',to:4,id,text:'안녕'},{token:five[0].token})).code,200)
 assert.equal((await call('profile',{op:'villageSend',to:0,id,text:'반가워'},{token:five[4].token})).code,200)
 assert.equal((await call('profile',{op:'villageRead'},{token:five[4].token})).json().letters.length,2)
 assert.equal((await call('profile',{op:'villageRead'},{token:five[2].token})).json().letters.length,0)
 assert.equal((await call('profile',{op:'giftRead',seen:0,spots:{fishtub:[3,4,0]}},{token:five[4].token})).code,200)
 await presentStory(call,five[4].token,five[0].token)
 assert.equal((await call('profile',{op:'villageSend',to:4,id,text:'없는 자리'},{token:other.token})).code,400)

 // Monsters: five strikes land together and three more finish it; everyone is paid once.
 const hunt=(t,b)=>call('hunt',b,{token:t.token}),field=(await hunt(five[0],{op:'read'})).json().monsters.find(m=>m.region==='lava'&&m.maxHp===8)
 const {roamingSpot}=await import('../../src/world/monsters/roaming.js'),at={...field,...roamingSpot(field.region,field.slot,0,Date.now()/1000)}
 await Promise.all(five.map(async t=>{
  const p=await load(t);p.state.tool='sword';p.state.spot={zone:at.region,seed:0,x:at.x,z:at.z,yaw:0};assert.equal((await save(t,p)).code,200)
 }))
 const hits=await Promise.all(five.map(t=>hunt(t,{op:'attack',region:at.region,slot:at.slot,generation:0,sequence:1})))
 assert.equal(hits.filter(r=>r.code===200).length,5)
 await new Promise(r=>setTimeout(r,900))
 const last3=await Promise.all(five.slice(0,3).map(t=>hunt(t,{op:'attack',region:at.region,slot:at.slot,generation:0,sequence:2})));assert.ok(last3.every(r=>r.code===200))
 const paid=await Promise.all(five.map(async t=>{
  const before=(await load(t)).state.home.miles,a=await hunt(t,{op:'redeem'}),b=await hunt(t,{op:'redeem'})
  assert.equal(a.code,200);assert.equal(b.json().changed,false)
  return (await load(t)).state.home.miles-before
 }))
 assert.equal(paid.filter(n=>n>0).length,5)
 assert.equal((await hunt(other,{op:'read'})).json().monsters.find(m=>m.region===at.region&&m.slot===at.slot).hp,8)

 // Leaving and signing in again keeps everything.
 const last=await load(five[3]),back=await join('dkrc','beomjin')
 assert.deepEqual(await load(back),last)
 // Guessing stops after twenty tries, for that name only.
 for(let i=0;i<20;i+=5)await Promise.all(Array.from({length:5},()=>enter('healing','jinju','wrong-password-123456')))
 assert.equal((await enter('healing','jinju')).code,429)
 assert.equal((await enter('healing','kyungmin')).code,200)
}
