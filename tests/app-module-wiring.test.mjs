import test from 'node:test'
import assert from 'node:assert/strict'
import {islandKeyboard} from '../src/app/input/island-keyboard.ts'
import {peerObservation} from '../src/app/network/peer-observation.ts'
import {startIslandSession} from '../src/app/session/admission.ts'
import {selectGuestStorage,storageKey} from '../src/render/online/island-storage.ts'

function keystroke(code,repeat=false){
 return {code,repeat,prevented:false,preventDefault(){this.prevented=true}}
}
test('island keyboard respects quality modal, shop chat, exit and held keys',t=>{
 const old=globalThis.document;t.after(()=>{globalThis.document=old});globalThis.document={querySelector:()=>null}
 let quality=true,chat=false,exits=0;const presses=[]
 const key=islandKeyboard(()=>({quality:{open:()=>quality},firPortrait:false,gearShop:{inside:()=>true,exit:()=>exits++},
  chat:{key:()=>chat},movement:{press:code=>presses.push(code)}}))
 key(keystroke('ArrowLeft'));assert.deepEqual(presses,[])
 quality=false;chat=true;key(keystroke('Escape'));assert.equal(exits,0)
 chat=false;const held=keystroke('Escape',true);key(held);assert.equal(held.prevented,true);assert.equal(exits,0)
 const escape=keystroke('Escape');key(escape);assert.equal(escape.prevented,true);assert.equal(exits,1)
 key(keystroke('ArrowLeft'));assert.deepEqual(presses,['ArrowLeft'])
})

test('remote observer ages a sample without replaying metadata and clears expired action',()=>{
 const events=[],badge={dataset:{}}
 const observe=peerObservation({guest:true,live:true,badge,school:{observe:p=>events.push(['school',p])},
  companions:{observe:p=>events.push(['pet',p])},studio:{observe:p=>events.push(['frame',p]),peerAge:p=>p.age,
   book:{observe:p=>events.push(['book',p])},decor:{observe:p=>events.push(['decor',p])}}})
 const peer={role:3,zone:'ice',seed:0,x:2,y:0,z:3,action:'dig',age:.2,plot:1}
 const first=observe(peer,10);assert.equal(first.sampled,true);assert.equal(first.peerAction,'dig');assert.equal(badge.dataset.plot,'1')
 assert.equal(events.find(([kind])=>kind==='pet')[1].role,1)
 const next=observe(peer,14);assert.equal(next.sampled,false);assert.equal(next.peerAction,'');assert.equal(badge.dataset.action,'')
 assert.equal(events.filter(([kind])=>kind==='pet').length,1)
 observe(null,15);assert.equal(badge.dataset.zone,'')
})
test('admission rejects incomplete new world session and consumes transient credentials',async()=>{
 try{
  const dataset={role:'2',world:'gang-park-park-min',village:'synthetic-test',host:'ignored',neighbors:'n',privateChannel:'private',realtime:'',channel:'test'}
  await assert.rejects(startIslandSession({dataset},{}),/World session is incomplete/)
  assert.equal(dataset.village,undefined);assert.equal(dataset.host,undefined);assert.equal(dataset.privateChannel,undefined)
  assert.match(storageKey('test'),/^kkuik\.world\.gang-park-park-min\.seat\.2\./)
  const guest={role:'3'};const result=await startIslandSession({dataset:guest},{})
  assert.equal(result.guest,true);assert.equal(result.profile,null);assert.equal(result.worldId,'kkuik')
 }finally{selectGuestStorage(0)}
})

test('shop keys preserve modal and text entry; Space uses current context only once',t=>{
 const old=globalThis.document;t.after(()=>{globalThis.document=old})
 let modal=false,chat=false,uses=0,exits=0,digs=0
 globalThis.document={querySelector:()=>modal?{}:null}
 const key=islandKeyboard(()=>({quality:{open:()=>false},firPortrait:false,chat:{key:()=>chat},
  gearShop:{inside:()=>true,use:()=>uses++,dig:()=>digs++,exit:()=>exits++},movement:{press(){}}}))
 for(const extra of [{isComposing:true},{defaultPrevented:true},{target:{closest:()=>({})}}]){
  const event={...keystroke('Space'),...extra};key(event);assert.equal(event.prevented,false)
 }
 modal=true;key(keystroke('Space'));modal=false;chat=true;key(keystroke('Space'));chat=false
 assert.equal(uses,0)
 key(keystroke('Space',true));assert.equal(uses,0)
 const event=keystroke('Space');key(event);assert.equal(uses,1);assert.equal(event.prevented,true)
 key(keystroke('Escape'));assert.equal(exits,1)
 key(keystroke('KeyF'));key(keystroke('KeyF',true));assert.equal(digs,1);assert.equal(uses,1)
})

test('on every island F uses what is in the hand, held or tapped, and Space does what stands nearby',t=>{
 const old=globalThis.document;t.after(()=>{globalThis.document=old});globalThis.document={querySelector:()=>null,getElementById:()=>null}
 const did=[],no={open:()=>false},swing={label:'',swing:true,run:()=>did.push('swing')},door={label:'',run:()=>did.push('door')}
 let action=door,shortcut=swing,where='home',aboard=true
 const key=islandKeyboard(()=>({quality:no,firPortrait:false,chat:{key:()=>false},gearShop:{inside:()=>false},movement:{press(){}},
  room:{inside:()=>false,editing:()=>false},jobs:{reading:()=>false},specialMenu:()=>false,residents:{open:()=>false,cottage:{inside:()=>false}},roster:null,post:no,away:no,localMap:{opened:()=>false},
  calendar:{isOpen:()=>false},guide:no,studio:{yard:no,decor:no,open:()=>false,working:()=>false},rides:{open:()=>false,toggle:()=>did.push('ride')},riding:()=>aboard,convoy:{riding:()=>false},clock:{elapsedTime:0},pair:null,fun:{key:()=>false,packet:()=>({action:''})},walks:{busy:()=>false},
  tour:{trip:{busy:()=>false,where:()=>where},chart:{opened:()=>false},visible:()=>false},hammer:{key:()=>false},games:{key:()=>false},angler:{busy:()=>false,key:()=>false},
  action,shortcut,leap:()=>did.push('leap'),greet:()=>did.push('greet')}))
 // Nobody gets on a bicycle in the middle of the sea.
 key(keystroke('KeyV'));assert.deepEqual(did,[]);aboard=false;key(keystroke('KeyV'));assert.deepEqual(did.splice(0),['ride'])
 key(keystroke('KeyF'));key(keystroke('KeyF',true));key(keystroke('Space'));key(keystroke('Space',true))
 assert.deepEqual(did.splice(0),['swing','swing','door'])
 action=undefined;key(keystroke('Space'));where='moon';key(keystroke('Space'));assert.deepEqual(did.splice(0),['greet','leap'])
 action={...swing};shortcut=undefined;key(keystroke('KeyF'));key(keystroke('Space'));assert.deepEqual(did.splice(0),['swing','leap'])
 action=door;key(keystroke('Space'));key(keystroke('Space',true));assert.deepEqual(did.splice(0),['door'])
 shortcut={label:'',run:()=>did.push('tool')};key(keystroke('KeyF'));key(keystroke('Space'));assert.deepEqual(did.splice(0),['tool','door'])
})
