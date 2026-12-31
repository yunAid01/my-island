import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement,perform} from '../src/world/land/settlement.ts'
import {tackle,changeTackle,equippedTackle,validFishingKit} from '../src/world/fishing/gear/fishing-kit.js'
import {buyRod,equipRod,rodWindow,rods} from '../src/world/fishing/gear/fishing-rods.ts'
import {castGear,Nibbles} from '../src/world/fishing/encounter/nibbles.ts'
import {validProfile} from '../server/profile-state.js'
const profile=home=>({version:1,role:0,home,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1,yaw:0}})
test('old profiles start with free gear; new gear purchases are independent, one-time and persistent',()=>{
 let home=settlement(null);assert.ok(validProfile(profile(home),0));assert.equal(equippedTackle(home,'float').id,'basic')
 home.miles=10000
 for(const slot of ['float','reel'])for(const item of tackle[slot].slice(1)){
  const before=home.miles
  assert.ok(changeTackle(home,slot,item.id,true));assert.equal(home.miles,before-item.cost)
  assert.equal(changeTackle(home,slot,item.id,true),false);assert.equal(home.miles,before-item.cost)
  assert.equal(equippedTackle(home,slot).id,item.id)
 }
 for(const rod of rods.filter(r=>r.id!=='basic'&&r.id!=='lava'))assert.ok(buyRod(home,rod.id))
 assert.ok(validProfile(profile(home),0));home=settlement(JSON.stringify(home))
 assert.equal(rodWindow(home),.72);assert.equal(equippedTackle(home,'float').id,'pearl');assert.equal(equippedTackle(home,'reel').id,'master')
 assert.ok(changeTackle(home,'float','basic',false));assert.ok(equipRod(home,'river'));assert.equal(rodWindow(home),.18)
 assert.equal(equippedTackle(home,'reel').id,'master');assert.ok(validProfile(profile(home),0))
})
test('each piece of tackle helps its own part of the wait and none creates bait or lands a missed fish',()=>{
 const none={window:0,precision:0},wait=(rod,float,reel,line,temper='rare',roll=.2)=>new Nibbles(0,roll,temper,castGear(rod,float,reel,line))
 const plain=wait(none,0,0,0,'plain'),better=wait({window:.72,precision:.014},.45,0,0,'plain')
 assert.equal(better.bite,plain.bite);assert.equal(plain.strike(plain.bite+1.1),'late');assert.equal(better.strike(better.bite+1.1),'caught')
 for(let i=0;i<60;i++){
  const base=wait(none,0,0,0,'rare',i/60),reel=wait(none,0,6,0,'rare',i/60),line=wait(none,0,0,.12,'rare',i/60),wild=wait({window:99,precision:99},99,99,99,'rare',i/60)
  assert.ok(reel.bite<base.bite);assert.equal(reel.taps.length,base.taps.length);assert.equal(reel.window,base.window)
  assert.ok(line.taps.length<=base.taps.length&&line.bite<=base.bite);assert.equal(line.window,base.window)
  assert.ok(wild.window<1.25&&wild.bite>1,'broken numbers stay bounded')
 }
 const taps=line=>Array.from({length:200},(_,i)=>wait(none,0,0,line,'rare',i/200).taps.length).reduce((a,b)=>a+b)
 assert.ok(taps(.04)<taps(0)&&taps(.08)<taps(.04)&&taps(.12)<taps(.08)&&taps(.12)>0)
 const home=settlement(null);home.worms=1;home.miles=500
 assert.ok(changeTackle(home,'float','leaf',true));assert.ok(changeTackle(home,'reel','bronze',true))
 assert.ok(perform(home,{type:'cast',i:0},0));assert.equal(home.worms,0);assert.equal(perform(home,{type:'cast',i:0},1),false)
})
test('malformed kits, unowned equipment and insufficient funds are refused',()=>{
 const home=settlement(null);home.miles=0
 assert.equal(changeTackle(home,'float','pearl',true),false)
 assert.equal(changeTackle(home,'reel','silver',false),false)
 assert.equal(changeTackle(home,'bad','basic',true),false)
 for(const invalid of [null,{}, {float:{owned:['leaf'],equipped:'pearl'},reel:{owned:[],equipped:'basic'}},{float:{owned:['leaf','leaf'],equipped:'leaf'},reel:{owned:[],equipped:'basic'}}]){
  home.fishingKit=invalid;assert.equal(validFishingKit(invalid),false);assert.equal(validProfile(profile(home),0),false)
  assert.equal(settlement(JSON.stringify(home)).fishingKit,undefined)
 }
})
