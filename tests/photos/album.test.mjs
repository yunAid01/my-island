import test from 'node:test'
import assert from 'node:assert/strict'
import {applyPhoto,cleanWord,emptyDecor,hungLimit,photoLimit,validDecor,validPhotoRequest} from '../../src/world/photos/album.js'
import {photoRequest,photoRpc} from '../../server/photos/handler.js'

const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),picture='/9j/'+'A'.repeat(120)
const add=n=>({op:'add',id:id(n),taken:1.8e12+n,place:'home',image:picture,thumb:picture})
test('an album holds its limit, newest first, and a repeated photo is not kept twice',()=>{
 const list=[];for(let n=0;n<photoLimit;n++)assert.equal(applyPhoto(list,add(n)),'')
 assert.equal(applyPhoto(list,add(0)),'');assert.equal(list.length,photoLimit);assert.equal(list[0].id,id(photoLimit-1))
 assert.equal(applyPhoto(list,add(99)),'full');assert.equal(applyPhoto(list,{op:'remove',id:id(3)}),'');assert.equal(applyPhoto(list,add(99)),'')
})
test('only a few photos hang at the studio and one at home',()=>{
 const list=[];for(let n=0;n<6;n++)applyPhoto(list,add(n))
 for(let n=0;n<hungLimit;n++)assert.equal(applyPhoto(list,{op:'hang',id:id(n),on:true}),'')
 assert.equal(applyPhoto(list,{op:'hang',id:id(5),on:true}),'wall');assert.equal(applyPhoto(list,{op:'hang',id:id(0),on:true}),'')
 applyPhoto(list,{op:'home',id:id(1),on:true});applyPhoto(list,{op:'home',id:id(2),on:true})
 assert.deepEqual(list.filter(p=>p.home).map(p=>p.id),[id(2)]);assert.equal(applyPhoto(list,{op:'remove',id:id(77)}),'missing')
})
test('decorations are whole numbers in range and short plain words',()=>{
 const good={...emptyDecor(),marks:[[0,0,1000,200,-180]],lines:[[2,1,[1,2,3,4]]],words:[['안녕',0,500,500,190,0]]}
 assert.ok(validDecor(good))
 for(const bad of [{frame:99},{filter:-1},{marks:[[0,0,1001,200,0]]},{marks:[[0,.5,0,200,0]]},{lines:[[0,0,[1,2,3]]]},{words:[['\n',0,1,1,190,0]]},{words:[['가'.repeat(21),0,1,1,190,0]]},{extra:1}])assert.ok(!validDecor({...good,...bad}),JSON.stringify(bad))
 assert.equal(cleanWord(' 가\n나 '),'가 나')
})
test('a request can name neither an owner nor anything but a JPEG',()=>{
 assert.ok(validPhotoRequest(add(1)))
 for(const bad of [{...add(1),account:'x'},{...add(1),image:'<svg>'.padEnd(200,'a')},{...add(1),place:'../x'},{op:'list',world:'dkrc'},{op:'drop'},null])assert.ok(!validPhotoRequest(bad))
})
test('the server passes on who is signed in and says when the table is not there yet',async()=>{
 const member={account:'a',world:'w',session:'s'},sent=[]
 const rpc=(status,data)=>(key,m,b)=>photoRpc(key,m,b,async(_url,o)=>{sent.push(JSON.parse(o.body));return {ok:status===200,status,json:async()=>data}})
 assert.deepEqual(await photoRequest('k',member,{op:'list'},rpc(404)),{code:200,data:{ready:false}})
 assert.deepEqual(sent[0],{access_key:'k',member_account:'a',world_id:'w',session_id:'s',op:'list',arg:{}})
 const odd=await photoRequest('k',member,{op:'list'},rpc(200,{photos:[{id:id(1),decor:{frame:999}}]}))
 assert.deepEqual(odd.data.photos[0].decor,emptyDecor())
 assert.equal((await photoRequest('k',member,{op:'drop'},rpc(200,{}))).code,400)
 await assert.rejects(photoRequest('k',member,{op:'list'},rpc(200,{error:'session'})),{sessionEnded:true})
})
