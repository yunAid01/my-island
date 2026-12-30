import test from 'node:test'
import assert from 'node:assert/strict'
import {fourWorlds} from '../src/world/accounts/four-worlds.js'
import {endSession,endingOf,endingText,memberFetch,onSessionOver,sessionOver} from '../src/render/hud/session-over.ts'
import {worldLease} from '../src/render/online/live-lease.ts'
import {startIslandSession} from '../src/app/session/admission.ts'
import {selectGuestStorage,selectedWorld,seatRole} from '../src/render/online/island-storage.ts'
import {personalFarmClient} from '../src/render/farming/personal-farm-client.ts'
import {cardRequest,cardRooms,cardView} from '../src/world/cards/rooms/online-cards.ts'
import {openProfile} from '../src/render/online/profile.ts'
import {gemStart} from '../src/world/cards/rules/fair-cards.ts'

const settle=async()=>{for(let i=0;i<20;i++)await Promise.resolve()}
const json=(status,body)=>new Response(body===undefined?'':JSON.stringify(body),{status})
const token=(world,account)=>['f1',world,account,'s','99','sig'].join('.')
function device(t){
 const rows=new Map();globalThis.localStorage={getItem:k=>rows.get(k)??null,setItem:(k,v)=>rows.set(k,String(v)),removeItem:k=>rows.delete(k)}
 const page={document:{hidden:false,addEventListener(){}},location:{search:'',hostname:'test',reload(){}},addEventListener(){}}
 Object.assign(globalThis,page)
 t.after(()=>{for(const key of ['localStorage',...Object.keys(page)])delete globalThis[key]})
}
const entrance=(world,role,more={})=>({dataset:{world,role:String(role),account:fourWorlds[world].members[role],profile:token(world,fourWorlds[world].members[role]),channel:'topic',hunt:'1',personalFarm:'1',visit:'1',realtime:'',...more}})

test('all fifteen seats enter with one personal token and no old-world channel',async t=>{
 device(t);t.mock.timers.enable({apis:['setInterval']});let seat=0;const seen=[],fresh=[]
 for(const n of [0,1])fresh.push((await openProfile(n,null,{getItem:()=>null,setItem(){}},()=>{})).state)
 t.mock.method(globalThis,'fetch',async(url,init)=>{seen.push({url,headers:new Headers(init.headers)});return json(200,{revision:1,state:fresh[seat]})})
 for(const [world,{members}] of Object.entries(fourWorlds))for(const role of members.keys()){
  seat=role%2;const body=entrance(world,role),button={textContent:'',hidden:true,dataset:{},classList:{toggle(){}}}
  let session
  try{session=await startIslandSession(body,button)}catch(e){assert.fail(world+role+': '+e.stack)}
  assert.equal(session.role,role);assert.equal(session.worldId,world);assert.equal(selectedWorld(),world);assert.equal(seatRole(role%2),role)
  assert.equal(session.token,token(world,members[role]));assert.ok(session.profile)
  assert.equal(session.sharedHunt,true);assert.equal(session.worldPilot,true)
  assert.deepEqual([session.hostToken,session.privateChannel,session.guestChannel,session.realtimeToken],['',undefined,undefined,''])
  assert.equal('profile' in body.dataset,false);assert.equal(body.dataset.channel,'topic')
  assert.equal(session.profile.state.role,role%2)
 }
 assert.ok(seen.some(x=>x.url==='/api/profile'))
 for(const {headers} of seen)assert.match(headers.get('authorization'),/^Bearer f1\./)
})
test('a wrong seat, somebody else\'s account or a missing room is refused before anything loads',async t=>{
 device(t);t.mock.method(globalThis,'fetch',()=>assert.fail('nothing may load'))
 for(const body of [entrance('boksul',0,{role:'2'}),entrance('dkrc',4,{account:'jiwon'}),entrance('dkrc',4,{channel:''}),entrance('dkrc',4,{profile:''}),entrance('dkrc',0,{role:''})])
  await assert.rejects(startIslandSession(body,{dataset:{}}),/incomplete/)
})
test('personal fields of five members are accepted, and six are not',async t=>{
 const fields=n=>Array.from({length:n},(_,seat)=>({seat,plots:[]}));let count=5
 t.mock.method(globalThis,'fetch',async()=>json(200,{world:'dkrc',fields:fields(count)}))
 const farm=personalFarmClient(token('dkrc','taeyoung'),'dkrc',Date.now,'/api/personal-farm')
 assert.equal(await farm.refresh(),true);assert.equal(farm.fields().length,5)
 count=6;assert.equal(await farm.refresh(),false)
})
test('the fifth seat plays cards',()=>{
 const rooms=[],id='0123456789abcdef',ask=(role,c)=>cardRequest(rooms,role,c,1000,()=>id,()=>.27)
 assert.ok(ask(4,{op:'create',mode:'one'}).changed);assert.ok(ask(0,{op:'join',id}).changed)
 assert.ok(ask(4,{op:'start',id,rev:rooms[0].rev}).changed);assert.ok(cardRooms(rooms))
 assert.ok(cardView(rooms,4,1000).room.game.hand.length>0);assert.equal(cardView(rooms,2,1000).room,null)
 selectGuestStorage(4,'dkrc');assert.equal(gemStart().owned.length,5)
 selectGuestStorage(0);assert.equal(gemStart().owned.length,4)
})
test('only 401 and the session code end a session; an ordinary conflict does not',async()=>{
 assert.equal(await endingOf(json(401)),'expired')
 assert.equal(await endingOf(json(409,{code:'session'})),'elsewhere')
 for(const res of [json(409),json(409,{}),json(409,{code:'other'}),json(503,{code:'session'}),json(200,{})])assert.equal(await endingOf(res),undefined)
})
// The ending is kept for the life of the page, so these run last and in order.
test('an old-world answer never ends a session, whatever its code',async t=>{
 t.mock.method(globalThis,'fetch',async()=>json(401));await memberFetch('old.token','/api/game',{});assert.equal(sessionOver(),undefined)
 t.mock.restoreAll();t.mock.method(globalThis,'fetch',async()=>json(409));await memberFetch(token('dkrc','jiwon'),'/api/profile',{});assert.equal(sessionOver(),undefined)
})
test('signing in elsewhere stops the renewals, tells every listener once and refuses later requests',async t=>{
 t.mock.timers.enable({apis:['setInterval'],now:0})
 let asked=0,ended=0;const heard=[]
 t.mock.method(globalThis,'fetch',async()=>{asked++;return json(409)})
 worldLease({token:token('dkrc','jiwon'),realtimeToken:'',open:true},'topic',()=>{},()=>{ended++})
 onSessionOver(why=>heard.push(why))
 t.mock.timers.tick(20000);await settle()
 t.mock.timers.tick(60000);await settle();assert.deepEqual([asked,ended,sessionOver()],[1,1,'elsewhere'])
 endSession('expired')
 assert.deepEqual(heard,['elsewhere']);assert.equal(sessionOver(),'elsewhere')
 await assert.rejects(memberFetch(token('dkrc','jiwon'),'/api/profile',{}),/expired/)
 for(const text of Object.values(endingText))assert.match(text,/연결이 끝났어요/)
})
