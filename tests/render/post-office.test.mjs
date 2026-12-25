import test from 'node:test'
import assert from 'node:assert/strict'
import {postOffice} from '../../src/render/post-office.ts'

// A small DOM surface for the modal's controls. Keep actual network and saves out of UI tests.
function ui(t){
 const original={document:globalThis.document,window:globalThis.window}
 t.after(()=>Object.assign(globalThis,original))
 function element(tag){
  return {tag,children:[],dataset:{},textContent:'',value:'',open:false,focus(){},
   setAttribute(k,v){this[k]=v},append(...nodes){this.children.push(...nodes)},
   replaceChildren(...nodes){this.children=nodes},showModal(){this.open=true},close(){this.open=false}}
 }
 const body=element('body')
 globalThis.document={body,head:element('head'),createElement:element}
 globalThis.window={setTimeout:()=>1}
 function flatten(n){return [n,...n.children.flatMap(flatten)]}
 const nodes=()=>flatten(body)
 const find=label=>nodes().find(n=>n.className===label||n.textContent===label)
 const write=msg=>{const field=find('words');field.value=msg;field.oninput()}
 const click=label=>find(label).onclick()
 return {nodes,find,write,click,text:()=>nodes().map(n=>n.textContent).join(' ')}
}
const flush=()=>new Promise(resolve=>setImmediate(resolve))
function stores(){
 const letters=[{id:'same',role:0,time:100,text:'비밀 편지'}]
 const villageLetters=[{id:'same',role:0,to:2,time:100,text:'공용 편지'},
  {id:'other',role:3,to:1,time:200,text:'타인의 편지'}]
 const sent=[],deleted=[]
 const store={online:true,read:async()=>({letters}),send:async text=>{sent.push(['pair',text]);return ''},
  remove:async id=>{deleted.push(['pair',id]);return ''}}
 const village={read:async()=>({letters:villageLetters}),send:async(text,to)=>{sent.push(['village',text,to]);return ''},
  remove:async id=>{deleted.push(['village',id]);return ''}}
 return {store,village,sent,deleted}
}

test('a guest can address all other residents, sees only their own mail and cannot open a private box',async t=>{
 const d=ui(t),{store,village,sent}=stores()
 const office=postOffice(store,()=>2,()=>{},undefined,village)
 office.show(0,true)
 assert.equal(office.open(),false)
 office.show(2);await flush()
 assert.match(d.text(),/공용 편지/)
 assert.doesNotMatch(d.text(),/타인의 편지|비밀/)
 d.click('envelope')
 assert.ok(d.find('효선에게'))
 assert.ok(!d.find('삭제'))
 office.close()
 office.show(3)
 assert.ok(d.find('혜린에게'))
 d.write('안녕!');d.click('save');await flush()
 assert.deepEqual(sent,[['village','안녕!',3]])
 assert.ok(d.find('receipt'))
})

test('same recipient has independent drafts for ordinary and private stationery',async t=>{
 const d=ui(t),{store,village,sent}=stores()
 const office=postOffice(store,()=>0,()=>{},undefined,village)
 office.show(1,true)
 assert.match(d.text(),/둘만의 비밀 우체국/)
 d.write('우리끼리');office.close()
 office.show(1)
 assert.equal(d.find('words').value,'')
 d.write('산책하자');office.close()
 office.show(2)
 assert.equal(d.find('words').value,'')
 office.close()
 office.show(1,true)
 assert.equal(d.find('words').value,'우리끼리')
 d.click('save');await flush();office.close()
 office.show(1)
 assert.equal(d.find('words').value,'산책하자')
 d.click('save');await flush()
 assert.deepEqual(sent,[['pair','우리끼리'],['village','산책하자',1]])
})

test('a late private read cannot populate another mailbox and identical IDs delete in the active store only',async t=>{
 const d=ui(t),{store,village,deleted}=stores()
 const original=store.read
 let deliver
 store.read=()=>new Promise(resolve=>{deliver=resolve})
 const office=postOffice(store,()=>0,()=>{},undefined,village)
 office.show(0,true);office.close();office.show(0)
 deliver(await original());await flush()
 d.click('보낸 편지')
 assert.doesNotMatch(d.text(),/비밀|타인의 편지/)
 d.click('envelope');assert.ok(d.find('효선에게'))
 d.click('삭제');d.click('정말 삭제');await flush()
 office.close();store.read=original
 office.show(0,true);await flush();d.click('보낸 편지');d.click('envelope')
 assert.ok(d.find('박꾸익에게'))
 d.click('삭제');d.click('정말 삭제');await flush()
 assert.deepEqual(deleted,[['village','same'],['pair','same']])
})

test('solo play still uses two local seats and shows no online controls',async t=>{
 const d=ui(t),{store,sent}=stores()
 const office=postOffice({...store,online:false},()=>1,()=>{})
 office.show(2)
 assert.equal(office.open(),false)
 office.show(0);d.write('차 마시자');d.click('save');await flush()
 assert.deepEqual(sent,[['pair','차 마시자']])
 assert.doesNotMatch(d.text(),/비밀/)
})

test('the public walk menu always has four destinations, and only an owner gets both private routes',async t=>{
 const {mailWalk}=await import('../../src/render/mail-walk.ts')
 const d=ui(t)
 const walks=[]
 let who=3,p={x:0,z:0}
 const mailbox=mailWalk({active:()=>who,post:{show:(box,privatePost=false)=>walks.push([box,privatePost])},
  position:()=>p,canGo:()=>true,full:true,notice:()=>assert.fail('route should reach the mailbox'),reset(){},
  walk(x,z,arrive){p={x,z};arrive()}})
 for(const role of [3,2,0,1]){
  who=role
  for(let box=0;box<4;box++){
   mailbox.show()
   const options=d.nodes().filter(n=>n.dataset.box!==undefined)
   assert.equal(options.length,4)
   const secret=d.nodes().filter(n=>n.dataset.secret)
   assert.equal(secret.length,role===0||role===1?2:0)
   options.find(n=>n.dataset.box===String(box)).onclick()
   assert.deepEqual(walks.at(-1),[box,false])
   mailbox.nearby().run()
   assert.deepEqual(walks.at(-1),[box,false])
  }
  if(role<2)for(const target of ['partner','mine']){
   mailbox.show()
   d.nodes().find(n=>n.dataset.secret===target).onclick()
   assert.deepEqual(walks.at(-1),[target==='mine'?role:1-role,true])
  }
 }
})

test('solo mail directions keep both original choices, with no third or fourth mailbox',async t=>{
 const {mailWalk}=await import('../../src/render/mail-walk.ts')
 const d=ui(t),walks=[]
 let p={x:0,z:0}
 const mailbox=mailWalk({active:()=>1,post:{show:box=>walks.push(box)},
  position:()=>p,canGo:()=>true,notice:()=>assert.fail(),reset(){},walk(x,z,arrive){p={x,z};arrive()}})
 for(const to of ['partner','mine']){
  mailbox.show()
  const options=d.nodes().filter(n=>n.dataset.to)
  assert.equal(options.length,2)
  options.find(n=>n.dataset.to===to).onclick()
 }
 assert.deepEqual(walks,[0,1])
})

test('private owners see an aggregate of retained pair mail only; normal, solo and guest mail never show it',async t=>{
 const d=ui(t)
 const {store,village}=stores()
 store.read=async()=>({letters:[
  {id:'a',role:0,time:100,text:'a private note'},
  {id:'b',role:1,time:200,text:'another private note'},
  {id:'c',role:2,time:300,text:'not owner pair'}
 ]})
 let me=0
 const office=postOffice(store,()=>me,()=>{},undefined,village)
 office.show(0,true);await flush()
 assert.ok(d.find('pairMemory'))
 assert.equal(d.find('pairMemoryReceived').textContent,'받은 편지 1통')
 assert.equal(d.find('pairMemorySent').textContent,'보낸 편지 1통')
 assert.match(d.find('pairMemoryLatest').textContent,/최근 편지/)
 office.close()
 office.show(0);await flush()
 assert.ok(!d.find('pairMemory'))
 office.close();me=2
 office.show(2,true);assert.equal(office.open(),false)
 office.show(2);await flush();assert.ok(!d.find('pairMemory'));office.close()
 me=1
 office.show(1,true);await flush()
 assert.equal(d.find('pairMemoryReceived').textContent,'받은 편지 1통')
 assert.equal(d.find('pairMemorySent').textContent,'보낸 편지 1통')
 office.close()
 store.read=async()=>({letters:[]})
 office.show(1,true);await flush()
 assert.equal(d.find('pairMemoryLatest').textContent,'아직 빈 비밀 편지함이에요.')
 office.close()
 const solo=postOffice({...store,online:false},()=>1,()=>{})
 solo.show(1);await flush();assert.ok(!d.find('pairMemory'));solo.close()
})
