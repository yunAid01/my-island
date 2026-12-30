import test from 'node:test'
import assert from 'node:assert/strict'
import {ids} from '../src/world/land/terrain.ts'
import {skylineSite,skylineBlocked} from '../src/world/sky/skyline.ts'
import {walkingGround} from '../src/world/travel/journey.ts'
import {landmarkEpisodes,landmarkApproach,landmarkEpisodeAt,readLandmarkJournal} from '../src/world/quests/landmark-episodes.ts'
import {readJourney,record} from '../src/world/homes/lanterns.ts'
import {readTale,summary} from '../src/world/quests/island-tale.ts'
import {landmarkLayers,landmarkMystery} from '../src/world/quests/landmark-layers.ts'
import {chronicleProgress} from '../src/world/quests/island-chronicle.ts'
import {landmarkOffer} from '../src/render/quests/landmark-interaction.ts'
import {landmarkJournal} from '../src/render/quests/landmark-journal.ts'
import {selectGuestStorage,storageKey} from '../src/render/online/island-storage.ts'
test('nine unique meaningful stories attach to actual accessible landmarks in every island',()=>{
 assert.deepEqual(Object.keys(landmarkEpisodes).sort(),[...ids].sort())
 for(const part of ['title','story','reflection'])assert.equal(new Set(Object.values(landmarkEpisodes).map(v=>v[part])).size,9)
 for(const id of ids)for(const seed of id==='home'?[0]:[0,1]){
  const goal=landmarkApproach(id,seed)
  assert.notEqual(walkingGround(id,seed,goal.x,goal.z),null,id)
  assert.equal(landmarkEpisodeAt(id,seed,goal)?.id,id)
  assert.equal(landmarkEpisodeAt(id,seed,{x:goal.x+3,z:goal.z}),undefined)
  if(id!=='home'){
   const landmark=skylineSite(id,seed)
   assert.equal(landmarkEpisodes[id].name,landmark.name)
   assert.equal(skylineBlocked(landmark,goal.x,goal.z),false)
  }
 }
})
test('journal filters invalid and duplicate keys and does not alter completed resident chronicle',()=>{
 assert.deepEqual(readLandmarkJournal(JSON.stringify(['lava','lava','bad','deep',{},'moon'])),['lava','deep','moon'])
 assert.deepEqual(readLandmarkJournal('bad'),[])
 const tale=readTale(JSON.stringify({heard:['lava-0','deep-1','moon-2'],ending:false,oldLetter:'none'}))
 const j=readJourney(null,tale);record(j,'fish',3)
 const saved=JSON.stringify(j),status=summary(j.tale)
 const journal=landmarkJournal(()=>0,{getItem:()=>null,setItem(){}})
 journal.discover(landmarkEpisodes.lava)
 assert.equal(journal.discover(landmarkEpisodes.lava),false)
 assert.equal(JSON.stringify(j),saved);assert.deepEqual(summary(j.tale),status)
})
test('discovery survives reload, isolates every local role/world and recovers failed writes',()=>{
 const saved=new Map(),storage={getItem:k=>saved.get(storageKey(k))??null,setItem:(k,v)=>saved.set(storageKey(k),v)}
 let role=0
 selectGuestStorage(0,'kkuik')
 try{
  const journal=landmarkJournal(()=>role,storage)
  assert.equal(journal.discover(landmarkEpisodes.lava),true)
  role=1;assert.deepEqual(journal.read(),[])
  journal.discover(landmarkEpisodes.moon)
  role=0;assert.deepEqual(landmarkJournal(()=>role,storage).read(),['lava'])
  selectGuestStorage(0,'gang-park-park-min');assert.deepEqual(journal.read(),[])
  journal.discover(landmarkEpisodes.ice)
  selectGuestStorage(0,'kkuik');assert.deepEqual(journal.read(),['lava'])
  assert.equal(journal.revealFinal(),true)
  assert.equal(landmarkJournal(()=>role,storage).finalSeen(),true)
  role=1;assert.equal(journal.finalSeen(),false);role=0
  selectGuestStorage(0,'gang-park-park-min');assert.equal(journal.finalSeen(),false)
  selectGuestStorage(0,'kkuik');assert.equal(journal.revealFinal(),false)
  let offline=true
  const transient=landmarkJournal(()=>0,{getItem:()=>null,setItem(){if(offline)throw Error('storage')}})
  transient.discover(landmarkEpisodes.deep);assert.ok(transient.temporary())
  offline=false;assert.equal(transient.discover(landmarkEpisodes.deep),false);assert.equal(transient.temporary(),false)
 }finally{selectGuestStorage(0,'kkuik')}
})

test('every linked landmark unfolds only from real existing resident clues and keeps old criteria',()=>{
 for(const id of ids.filter(id=>id!=='home')){
  const partner=chronicleProgress(id,[]).partner
  const two=[id+'-0',id+'-1'],four=[...two,id+'-2',id+'-3'],linked=[...four,partner+'-0',partner+'-1']
  assert.ok(landmarkLayers(id,[id+'-0',id+'-0','wrong-2']).every(v=>!v.text))
  assert.deepEqual(landmarkLayers(id,two).map(v=>!!v.text),[true,false])
  assert.deepEqual(landmarkLayers(id,four).map(v=>!!v.text),[true,false])
  assert.deepEqual(landmarkLayers(id,linked).map(v=>!!v.text),[true,true])
  assert.ok(landmarkLayers(id,linked).every(v=>v.text.length>100))
 }
 assert.deepEqual(landmarkLayers('home',['lava-0','lava-1']).map(v=>!!v.text),[true,false])
 assert.deepEqual(landmarkLayers('home',['lava-0','lava-1','moon-0','moon-1']).map(v=>!!v.text),[true,true])
})
test('actual approach offer revalidates distance and region on activation; revisits do not award progress',()=>{
 const id='lava',seed=0,goal=landmarkApproach(id,seed)
 let p={...goal},valid=true,seen=false,opens=0
 const book={landmarkHeard:()=>seen,landmark:episode=>{assert.equal(episode.id,id);seen=true;opens++}}
 const offer=()=>landmarkOffer(id,seed,()=>p,()=>valid,book)
 const first=offer();assert.ok(first)
 p={...goal,x:goal.x+4};first.run();assert.equal(opens,0)
 p={...goal};valid=false;first.run();assert.equal(opens,0)
 valid=true;first.run();assert.equal(opens,1)
 const again=offer();assert.match(again.label,/다시 읽기/);again.run();assert.equal(opens,2)
 const home=landmarkApproach('home',0)
 assert.match(landmarkOffer('home',0,()=>home,()=>true,{...book,landmarkFinalReady:()=>true}).label,/마지막 이야기/)
 assert.equal(landmarkOffer('home',0,()=>home,()=>true,book),undefined,'real home picture action stays available after discovery')
})

test('the overarching conclusion requires all eight real linked chronicles, never only old seven-island finale',()=>{
 const actual=ids.filter(id=>id!=='home').flatMap(id=>[0,1,2,3].map(i=>id+'-'+i))
 const legacy=actual.filter(k=>!k.startsWith('deep-'))
 assert.equal(landmarkMystery(legacy).complete,false)
 assert.equal(landmarkMystery([...legacy,...legacy,'deep-8','made-up']).final,undefined)
 assert.equal(landmarkMystery(actual.slice(0,-1)).complete,false)
 const final=landmarkMystery(actual)
 assert.equal(final.connections,4);assert.equal(final.complete,true);assert.ok(final.final.text.length>200&&final.final.reply.length>200)
})
