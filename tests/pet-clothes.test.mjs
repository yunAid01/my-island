import test from 'node:test'
import assert from 'node:assert/strict'
import {buyPetClothes,buyPetTrail,petClothes,petShort,petTrails,rubies,usePetTrail} from '../src/world/pets/pet-clothes.ts'
import {classicLook,outfitFor,rackOf,shopLook,validPetTrail,validPetWear,wearPetClothes} from '../src/world/pets/pet-looks.ts'
import {validPetRack} from '../src/world/plaza/new-town-save.js'
import {emptyBag} from '../src/world/forge/mine.ts'
import {readPose,publicPose} from '../src/world/talk/pair.ts'
const purse=(rubies=0)=>({miles:9000,wood:99,stock:[99,99,99,99],mine:{...emptyBag(),ores:[0,0,0,0,0,rubies]}})
test('ten sets a season for miles or a basket, six for rubies alone, no two alike',()=>{
 // The rail at home; the far islands' own sets are checked with the islands.
 const home=petClothes.slice(0,46)
 for(let s=0;s<4;s++)assert.equal(petClothes.filter(o=>o.season===s).length,10)
 assert.equal(home.filter(Boolean).length,46);assert.equal(petTrails.length,4)
 for(const key of ['id','name','note'])assert.equal(new Set(petClothes.filter(Boolean).map(o=>o[key])).size,petClothes.filter(Boolean).length,key)
 for(const [i,o] of home.entries()){
  const free=o.miles+o.wood+o.stock.reduce((a,b)=>a+b)
  if(i<40)assert.ok(o.ruby===0&&free>0,o.name);else assert.ok(o.ruby>0&&free===0,o.name)
 }
 // Finer needlework always costs more miles.
 const top=g=>Math.max(...home.filter(o=>o.grade===g).map(o=>o.miles)),low=g=>Math.min(...home.filter(o=>o.grade===g&&o.miles).map(o=>o.miles))
 for(let g=1;g<4;g++)assert.ok(low(g)>top(g-1))
})
test('a set is paid once, in full, and every friend may borrow it',()=>{
 const s=purse(5),n=s.miles,o=petClothes[9]
 assert.equal(buyPetClothes(s,9),'');assert.equal(s.miles,n-o.miles);assert.equal(s.wood,99-o.wood);assert.deepEqual(s.stock,o.stock.map(k=>99-k))
 const after=JSON.stringify(s);assert.equal(buyPetClothes(s,9),'owned');assert.equal(JSON.stringify(s),after)
 assert.ok(wearPetClothes(s,'tiger',9)&&wearPetClothes(s,'dragon',9));assert.equal(wearPetClothes(s,'tiger',8),false);assert.equal(wearPetClothes(s,'cat',9),false)
 assert.ok(validPetRack(s.petRack));assert.ok(wearPetClothes(s,'tiger'));assert.deepEqual(s.petRack.wearing,{dragon:9})
 const poor={miles:0,wood:0,stock:[0,0,0,0]};for(let i=0;i<46;i++)assert.equal(buyPetClothes(poor,i),'short');assert.deepEqual(poor,{miles:0,wood:0,stock:[0,0,0,0]})
 for(const bad of [-1,46,1.5])assert.equal(buyPetClothes(s,bad),'bad')
})
test('the T1 kits hang on their own rail, cost what the grown-up ones do and are saved',()=>{
 const kits=petClothes.flatMap((o,n)=>o?.season===8?[[n,o]]:[])
 assert.deepEqual(kits.map(([n])=>n),[58,59,60]);assert.deepEqual(kits.map(([,o])=>o.miles),[180,180,280])
 const s=purse();for(const [n] of kits)assert.equal(buyPetClothes(s,n),'')
 assert.equal(s.miles,9000-640);assert.ok(wearPetClothes(s,'siru',60)&&wearPetClothes(s,'boksul',58));assert.ok(validPetRack(s.petRack))
 assert.ok(validPetWear({boksul:60},0));assert.equal(validPetWear({boksul:61},0),false)
 assert.equal(validPetRack({...s.petRack,owned:[61]}),false)
})
test('rubies buy the cabinet and the trails, and miles never can',()=>{
 const s=purse(petClothes[40].ruby+petTrails[0].ruby-1);assert.equal(petShort(s,40).ruby,false)
 assert.equal(buyPetClothes(s,40),'');assert.equal(s.miles,9000);assert.equal(buyPetTrail(s,0),petTrails[0].ruby>rubies(s)?'short':'')
 const t=purse(1);assert.equal(buyPetTrail(t,0),'');assert.equal(rubies(t),0);assert.equal(t.petRack.trail,0);assert.ok(usePetTrail(t,-1));assert.equal(usePetTrail(t,2),false);assert.ok(validPetRack(t.petRack));assert.equal(rackOf({}).trail,-1)
})
test('a set lies over the old look and the partner is told only valid ones',()=>{
 const state={role:0,petOutfits:{boksul:'star'},companionWear:{boksul:3}}
 assert.equal(shopLook(outfitFor(state,'boksul')),3);assert.equal(classicLook(state,'boksul'),'star');assert.equal(shopLook('sheep'),undefined);assert.equal(outfitFor({...state,companionWear:undefined},'boksul'),'star')
 assert.ok(validPetWear({boksul:45},0));for(const [v,r] of [[{boksul:46},0],[{park:1},0],[{boksul:1.5},0],[[],0],[null,1]])assert.equal(validPetWear(v,r),false)
 assert.ok(validPetTrail(3));assert.equal(validPetTrail(4),false)
 const pose={role:1,zone:'home',seed:0,x:0,y:0,z:0,yaw:0,wave:false,action:'',age:0}
 assert.deepEqual(readPose({...pose,companionWear:{wawa:7},companionTrail:2},0).companionWear,{wawa:7})
 assert.equal(readPose({...pose,companionWear:{boksul:7}},0),null);assert.equal(readPose({...pose,companionTrail:9},0),null)
 const seen=publicPose({...pose,companionWear:{wawa:7},companionTrail:2,petRack:{owned:[7]}})
 assert.deepEqual(seen.companionWear,{wawa:7});assert.equal(seen.companionTrail,2);assert.ok(!('petRack' in seen))
})
