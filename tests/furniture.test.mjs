import test from 'node:test'
import assert from 'node:assert/strict'
import {validProfile} from '../server/profile-state.js'
import {openProfile} from '../src/render/online/profile.ts'
import {decorationBook} from '../src/render/room/room-book.ts'
import {roomDefaults,roomTheme} from '../src/world/homes/room-decor.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {housePlan} from '../src/world/homes/house-plan.ts'
import {houseKey,validRoomKey} from '../src/world/homes/indoor-presence.ts'
import {buyFurniture,targetPiece,furnitureAvailable,canPlace,firstSpace,furnishings,furnitureBlocks,roomPieces} from '../src/world/furniture/furniture.ts'

test('purchases add individual furniture units per profile and invalid inventory does not discard savings',async()=>{
 const data=new Map(),store={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}
 const profile=await openProfile(1,null,store,()=>{}),s=profile.state.home
 s.miles=0
 assert.ok(buyFurniture(s,0))
 assert.equal(s.furniture,undefined)
 s.miles=90000
 for(const [i,{price}] of furnishings.entries()){
  const before=s.miles
  assert.equal(buyFurniture(s,i,Date.UTC(2026,11,23),1),'')
  assert.equal(s.miles,before-price)
  if(i!==20){assert.equal(buyFurniture(s,i,Date.UTC(2026,11,23),1),'');assert.equal(s.miles,before-2*price)}
  else assert.ok(buyFurniture(s,i,Date.UTC(2026,11,23),1))
 }
 assert.ok(validProfile(profile.state,1))
 profile.change()
 const restored=await openProfile(1,null,store,()=>{})
 assert.deepEqual(restored.state.home.furniture,s.furniture)
 for(const bad of [[.5],[furnishings.length],[-1],null,'sofa']){
  const home={...s,furniture:bad}
  assert.equal(validProfile({...profile.state,home},1),false)
  const clean=settlement(JSON.stringify(home))
  assert.equal(clean.furniture,undefined)
  assert.equal(clean.miles,s.miles)
 }
})

test('furniture keeps each door, character and fixture accessible, including after rotating and stowing',()=>{
 for(const level of [0,1,2,3]){
  const plan=housePlan(level),here={x:0,z:plan.entry}
  const sofa={index:0,x:0,z:0,turn:0}
  assert.ok(canPlace(plan,[],sofa,here))
  assert.ok(furnitureBlocks([sofa],1.43,0))
  assert.ok(!furnitureBlocks([{...sofa,turn:1}],1.43,0))
  for(const target of [plan.bed,plan.dresser,plan.books,plan.tea,plan.fire,here,{x:0,z:0},{x:99,z:99}].filter(Boolean)){
   assert.ok(!canPlace(plan,[sofa],{index:1,x:target.x,z:target.z,turn:0},here))
  }
  const pieces=[]
  for(const i of furnishings.keys()){
   assert.ok(firstSpace(plan,[],i,here))
   if(i>=8)continue
   const item=firstSpace(plan,pieces,i,here)
   assert.ok(item,'item '+i+' fits in room '+level)
   pieces.push(item)
  }
  assert.deepEqual(roomPieces(pieces,plan,[...furnishings.keys()]),pieces)
  assert.deepEqual(roomPieces([null,'x',sofa,sofa,{...sofa,index:1,turn:6}],plan,[0,1]),[sofa])
  assert.deepEqual(roomPieces([sofa],plan,[1]),[])
 }
})

test('furniture positions are per room and player, with cancel, store, and reload independent of the wallpaper',()=>{
 const data=new Map(),book=decorationBook({getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)})
 const p=housePlan(0),piece={index:0,x:1,z:.5,turn:3}
 const read=(seat,id)=>book.read(seat,id,p,[0])
 book.save(1,0,{...roomDefaults(0),wall:2,pieces:[piece]})
 const draft=read(1,0)
 assert.deepEqual(draft.pieces,[piece])
 draft.pieces[0].turn=1
 assert.deepEqual(read(1,0).pieces,[piece])
 assert.deepEqual(read(1,1).pieces,[])
 assert.deepEqual(read(0,0).pieces,[])
 book.save(1,0,{...draft,pieces:[]})
 assert.deepEqual(read(1,0).pieces,[])
 assert.equal(read(1,0).wall,2)
})

test('seasonal and festival items only unlock during the right event',()=>{
 const s={miles:5000},winter=Date.UTC(2026,10,30,15)
 assert.ok(buyFurniture(s,19,winter-1))
 assert.ok(buyFurniture(s,20,winter,0))
 assert.equal(s.miles,5000)
 assert.equal(furnitureAvailable(19,winter,0),'')
 assert.equal(buyFurniture(s,20,winter,1),'')
 assert.equal(buyFurniture(s,19,winter,0),'')
})

test('extensions preserve an independent theme and desk choice and expose reachable furniture',()=>{
 const data=new Map(),book=decorationBook({getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)})
 assert.throws(()=>housePlan(1,2))
 const lounge=housePlan(3),study=housePlan(3,1)
 const desk={index:6,x:0,z:0,turn:1},rug={index:13,x:0,z:1.5,turn:0}
 assert.equal(validRoomKey(houseKey(1,3,1)),true)
 assert.notEqual(houseKey(1,3,1),houseKey(1,3))
 assert.ok(canPlace(study,[desk],rug))
 assert.ok(!furnitureBlocks([rug],0,0))
 assert.equal(targetPiece(study,[desk,rug],2,0),desk)
 const design={...roomTheme(roomDefaults(1),3),desk:2,pieces:[desk,rug]}
 book.save(1,1,design,1)
 assert.deepEqual(book.read(1,1,study,[6,13]),design)
 assert.deepEqual(book.read(1,1,lounge,[6,13]).pieces,[])
})

test('multiple units place independently, transfer between rooms and survive profile reload',async()=>{
 const {migrateFurniture,availableFurniture,storeFurniture}=await import('../src/render/furniture/furniture-ledger.ts')
 const data=new Map(),store={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}
 const profile=await openProfile(1,null,store,()=>{}),home=profile.state.home
 home.miles=5000
 assert.equal(buyFurniture(home,9),'');assert.equal(buyFurniture(home,9),'')
 assert.equal(migrateFurniture(home,1,store),true)
 const plan=housePlan(1),a=firstSpace(plan,[],9),b=firstSpace(plan,[a],9)
 assert.ok(a&&b);assert.equal(availableFurniture(home,'0.0',9),2)
 assert.ok(storeFurniture(home,'0.0',[a,b]))
 assert.equal(availableFurniture(home,'1.0',9),0)
 assert.equal(storeFurniture(home,'1.0',[a]),false)
 assert.ok(storeFurniture(home,'0.0',[b]))
 assert.equal(availableFurniture(home,'1.0',9),1)
 assert.ok(storeFurniture(home,'1.0',[a]))
 assert.ok(validProfile(profile.state,1))
 profile.change()
 const restored=await openProfile(1,null,store,()=>{})
 assert.deepEqual(restored.state.home.furnitureRooms,home.furnitureRooms)
 assert.equal(availableFurniture(restored.state.home,'0.1',9),0)
 assert.equal(validProfile({...profile.state,home:{...home,furnitureRooms:{...home.furnitureRooms,'0.1':[a]}}},1),false)
})

test('legacy one-per-room unlocks migrate once without losing placed items or granting extra free units',async()=>{
 const {migrateFurniture,availableFurniture}=await import('../src/render/furniture/furniture-ledger.ts')
 const home=settlement(null),data=new Map(),store={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}
 home.levels=[1,1];home.furniture=[0]
 const book=decorationBook(store),p=firstSpace(housePlan(1),[],0)
 book.save(0,0,{...roomDefaults(0),pieces:[p]})
 book.save(0,1,{...roomDefaults(1),pieces:[p]})
 assert.ok(migrateFurniture(home,0,store))
 assert.deepEqual(home.furniture,[0,0]);assert.deepEqual(home.furnitureRooms['0.0'],[p]);assert.deepEqual(home.furnitureRooms['1.0'],[p])
 assert.equal(availableFurniture(home,'0.1',0),0)
 assert.equal(migrateFurniture(home,0,store),false)
 assert.deepEqual(home.furniture,[0,0])
})