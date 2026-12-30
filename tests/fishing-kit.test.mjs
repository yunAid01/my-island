import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement,perform} from '../src/world/land/settlement.ts'
import {tackle,changeTackle,equippedTackle,validFishingKit} from '../src/world/fishing/gear/fishing-kit.js'
import {buyRod,equipRod,rodWindow,rods} from '../src/world/fishing/gear/fishing-rods.ts'
import {Cast} from '../src/world/fishing/catalog/fishing.ts'
import {FishingChallenge} from '../src/world/fishing/encounter/fishing-challenge.ts'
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
test('gear bonuses extend different stages and do not create bait or bypass missed hits',()=>{
 const base=new Cast(0,0),better=new Cast(0,0,.72+.45)
 assert.equal(base.strike(4.4),'miss');assert.equal(better.strike(4.4),'caught')
 const clamped=new Cast(0,0,100);assert.equal(clamped.strike(4.8),'miss')
 const reel=new FishingChallenge(0,true,.2,.72,6)
 assert.equal(reel.duration,24);assert.equal(reel.snapshot(18).remaining,6);assert.equal(reel.snapshot(24).status,'lost')
 assert.equal(new FishingChallenge(0,true,0,0,100).duration,24)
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
