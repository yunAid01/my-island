import {firstSave} from '../server/four-worlds/save.js'
import {validProfile} from '../server/profile-state.js'
import {furnitureKinds} from '../src/world/furniture/furniture-stock.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import {validIsles,logLimit} from '../src/world/far-isles/life/log.js'
import {bite,fishMiles,isleFish} from '../src/world/far-isles/life/fish.ts'
import {foes,think} from '../src/world/far-isles/life/foes.ts'
import {meals,menuOf} from '../src/world/far-isles/life/meals.ts'
import {memories} from '../src/world/far-isles/life/memories.ts'
import {boxOf,keep,sellAll} from '../src/world/far-isles/life/purse.ts'
import {quests} from '../src/world/far-isles/life/quest-list.ts'
import {advance,askOf,goalsOf,handIn,progress,take} from '../src/world/far-isles/life/quests.ts'
import {ownsRide,rides} from '../src/world/far-isles/life/rides.ts'
import {parked,roll} from '../src/world/far-isles/life/drive.ts'
import {boons,buyTackle,tackles,useBait,wearTackle,wornTackle} from '../src/world/far-isles/life/gear.ts'
import {isleClothes,islePets} from '../src/world/far-isles/wares.ts'
import {clothes} from '../src/world/wardrobe/player-clothes.ts'
import {petClothes} from '../src/world/pets/pet-clothes.ts'
import {validPetRack} from '../src/world/plaza/new-town-save.js'

const unique=list=>assert.equal(new Set(list).size,list.length)

test('every island record is a short word and a whole number',()=>{
 assert.ok(validIsles({}));assert.ok(validIsles({'fish.carp':3,'done.roll-call':20817}))
 for(const bad of [null,[],{'fish.carp':-1},{'fish.carp':1.5},{'fish.carp':'3'},{'FISH carp':1},Object.fromEntries(Array.from({length:logLimit+1},(_,i)=>['a.b'+i,1]))])assert.equal(validIsles(bad),false)
})

test('all that a player can do on both islands still fits the record',()=>{
 const log={}
 for(const f of isleFish)keep(log,f,f.cm[1])
 for(const f of foes)log['foe.'+f.id]=999
 for(const t of tackles)log['gear.'+t.id]=5
 for(const slot of ['rod','float','reel','bait'])wearTackle(log,slot,tackles.find(t=>t.slot===slot).id)
 log['star.all']=9999
 for(const m of memories)log['mem.'+m.id]=1
 for(const m of meals)log['meal.'+m.id]=50
 for(const r of rides)log['ride.'+r.id]=1
 for(const q of quests){log['done.'+q.id]=21000;log['on.'+q.id]=21000;goalsOf(q,1).forEach((_,i)=>log['go.'+q.id+'.'+i]=5)}
 assert.ok(validIsles(log),'a full album must be a valid save')
 for(const list of [isleFish,foes,memories,meals,quests,rides])unique(list.map(k=>k.id))
})

test('a quest is asked, done and rewarded once',()=>{
 for(const q of quests.filter(q=>!q.daily)){
  const log=q.after?{['done.'+q.after]:1}:{}
  assert.ok(take(log,q,5),q.id);assert.equal(take(log,q,5),false);assert.equal(handIn(log,q,5),false,'nothing is paid before it is done')
  for(const g of goalsOf(q,5))advance(log,q.isle,{do:g.do,id:g.id,n:g.n},5)
  assert.ok(progress(log,q,5).ready,q.id);assert.equal(askOf(log,q.isle,q.from,5)?.state,'ready')
  assert.ok(handIn(log,q,5));assert.equal(handIn(log,q,5),false);assert.equal(take(log,q,6),false)
  assert.ok(validIsles(log));assert.deepEqual(Object.keys(log).filter(k=>!k.startsWith('done.')),[],'an ended quest leaves only its mark')
 }
})

test('daily errands come back the next day',()=>{
 for(const q of quests.filter(q=>q.daily)){
  const log=q.after?{['done.'+q.after]:1}:{};assert.ok(take(log,q,9))
  for(const g of goalsOf(q,9))advance(log,q.isle,{do:g.do,id:g.id,n:g.n},9)
  assert.ok(handIn(log,q,9));assert.equal(take(log,q,9),false);assert.ok(take(log,q,10))
 }
})

test('gifts of quests are never for sale and always exist',()=>{
 for(const q of quests.filter(q=>q.gift?.kind==='cloth')){const w=isleClothes.find(c=>c.id===q.gift.id);assert.ok(w,q.gift.id);assert.equal(w.miles,0);assert.equal(w.isle,q.isle)}
 assert.equal(isleClothes.filter(c=>!c.miles).length,quests.filter(q=>q.gift?.kind==='cloth').length)
})

test('fish are weighed fairly and leave the cool box when sold',()=>{
 for(const isle of ['dankook','future-city'])for(const water of ['pond','sea'])for(let i=0;i<20;i++){
  if(!isleFish.some(f=>f.isle===isle&&f.water===water))continue
  const {kind,cm}=bite(isle,water,i%2===0,i,()=>i/20);assert.equal(kind.isle,isle);assert.equal(kind.water,water);assert.ok(cm>=kind.cm[0]&&cm<=kind.cm[1]*1.01)
 }
 const f=isleFish[0],log={};assert.ok(fishMiles(f,f.cm[1])>=fishMiles(f,f.cm[0]))
 assert.deepEqual(keep(log,f,f.cm[0]),{fresh:true,record:false});assert.equal(keep(log,f,f.cm[1]).record,true)
 assert.equal(boxOf(log,f.isle)[0].n,2);assert.equal(sellAll(log,f.isle),fishMiles(f,f.cm[0])+fishMiles(f,f.cm[1]));assert.equal(sellAll(log,f.isle),0);assert.equal(log['fish.'+f.id],2)
})

test('three different trays every day of the year',()=>{for(let d=0;d<366;d++)unique(menuOf(d).map(m=>m.id))})

test('a monster keeps near its home',()=>{
 for(const f of foes){
  const m={x:0,z:0,home:{x:0,z:0},hp:f.hp,yaw:0,goal:0,stun:0,windup:0};let n=1;const random=()=>(n=(n*16807)%2147483647)/2147483647
  for(let i=0;i<3000;i++){const {go,yaw}=think(f,m,{x:3,z:2},1/30,random);m.x+=Math.sin(yaw)*go/30;m.z+=Math.cos(yaw)*go/30;m.yaw=yaw}
  assert.ok(Math.hypot(m.x,m.z)<40,f.id)
 }
})

test('wheels stop at walls and never leave the ground',()=>{
 const flat={height:(x,z)=>z>30?undefined:0,ray:()=>null,sea:-5}
 for(const r of rides){
  const w=parked(0,0,0,0);for(let i=0;i<900;i++)roll(w,r,1,0,false,1/60,flat)
  assert.ok(w.z<=30&&w.z>5,r.id+' ended at '+w.z);assert.ok(Math.abs(w.speed)<=r.top)
 }
 assert.ok(ownsRide({},[],rides.find(r=>r.id==='bike')));assert.equal(ownsRide({},[],rides.find(r=>r.id==='scooter')),false)
})

test('what the islands sell keeps its place in the wardrobe',()=>{
 assert.deepEqual(clothes.slice(130,154).map(c=>c.id),isleClothes.map(c=>c.id));unique(isleClothes.map(c=>c.id))
 assert.deepEqual(petClothes.slice(49,58),islePets);assert.equal(petClothes[46],undefined)
 const rack=(n,worn=true)=>({owned:[n],trails:[],wearing:worn?{boksul:n}:{},trail:-1})
 for(const n of [0,45,49,57])assert.ok(validPetRack(rack(n)),'pet set '+n)
 for(const n of [46,48]){assert.ok(validPetRack(rack(n,false)));assert.equal(validPetRack(rack(n)),false,'a charm is not a dress')}
 assert.equal(validPetRack(rack(61,false)),false)
})

test('island tackle is bought once, worn, and bait runs out',()=>{
 unique(tackles.map(t=>t.id));for(const isle of ['dankook','future-city'])for(const slot of ['rod','float','reel','bait'])assert.ok(tackles.filter(t=>t.isle===isle&&t.slot===slot).length>1,isle+slot)
 const log={};assert.equal(buyTackle(log,'pencil',259),undefined);assert.deepEqual(log,{});assert.equal(buyTackle(log,'pencil',260),260);assert.equal(buyTackle(log,'pencil',999),undefined,'a rod is sold once')
 assert.equal(wornTackle(log,'rod').id,'pencil');assert.equal(wearTackle(log,'rod','blossom'),false);assert.ok(wearTackle(log,'rod'));assert.equal(wornTackle(log,'rod'),undefined)
 assert.equal(buyTackle(log,'honor',99999),undefined,'miles cannot stand in for stars');log['star.all']=45;assert.equal(buyTackle(log,'honor',0),0);assert.equal(log['star.all'],undefined);assert.ok(validIsles(log))
 assert.equal(buyTackle(log,'petalbait',60),60);const plain=boons({}).rare;assert.ok(boons(log).rare>plain);for(let i=4;i>=0;i--)assert.equal(useBait(log).left,i);assert.equal(useBait(log),undefined);assert.ok(validIsles(log))
})

test('every pond has its own fish and rarer luck brings rarer fish',()=>{
 for(const spot of ['falls','lotus','reed','deep']){const own=isleFish.filter(f=>f.spot===spot);assert.ok(own.some(f=>f.rank==='legend'));assert.ok(own.filter(f=>f.rank!=='common').length>2)}
 let i=0;const roll=()=>(i=(i*7+3)%101)/101,count=(rare,spot)=>{i=5;let n=0;for(let k=0;k<400;k++){const f=bite('dankook','pond',false,0,roll,spot,rare).kind;assert.ok(!f.spot||f.spot===spot);if(f.rank!=='common')n++}return n}
 assert.ok(count(.3,'lotus')>count(0,'lotus'));assert.ok(count(0,'deep')>0)
})

test('each of the four worlds takes a save with everything from the islands in it',()=>{
 for(let seat=0;seat<5;seat++){
  const p=firstSave(seat);buyTackle(p.home.isles={},'pencil',9999)
  p.wardrobe={owned:clothes.map((_,i)=>i),wearing:clothes.length-1}
  p.home.petRack={owned:[57],trails:[],wearing:{boksul:57},trail:-1}
  p.home.furniture=[furnitureKinds-1]
  assert.ok(validProfile(p,seat%2),'seat '+seat)
 }
 const p=firstSave(0);p.home.isles={nonsense:1};assert.equal(validProfile(p,0),false)
})
