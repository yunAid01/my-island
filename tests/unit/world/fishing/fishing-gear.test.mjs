import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement} from '../../../../src/world/land/settlement.ts'
import {changeTackle,equippedTackle,tackle,validFishingKit} from '../../../../src/world/fishing/gear/fishing-kit.js'
import {buyRod} from '../../../../src/world/fishing/gear/fishing-rods.ts'
import {gearCode,gearOf,readGear,starterGear,validGear} from '../../../../src/world/fishing/gear/fishing-gear.ts'
import {FishingChallenge} from '../../../../src/world/fishing/encounter/fishing-challenge.ts'
import {publicPose,readPose} from '../../../../src/world/talk/pair.ts'
test('lines are bought like other tackle, and saves from before lines or nets stay valid',()=>{
 const home=settlement(null);home.miles=5000
 const rack={owned:[],equipped:'basic'}
 for(const old of [{float:rack,reel:rack},{float:rack,reel:rack,net:rack}])assert.ok(validFishingKit(structuredClone(old)))
 for(const bad of [{float:rack},{float:rack,reel:rack,rope:rack},{float:rack,reel:rack,line:{owned:[],equipped:'braid'}}])assert.equal(validFishingKit(structuredClone(bad)),false)
 home.fishingKit=structuredClone({float:rack,reel:rack})
 assert.ok(changeTackle(home,'line','braid',true));assert.equal(home.miles,4550)
 const again=settlement(JSON.stringify(home));assert.equal(equippedTackle(again,'line').id,'braid')
})
test('a tougher line only slows the fish, never the timing window',()=>{
 for(const rare of [false,true]){
  const plain=new FishingChallenge(0,rare,.3,.36,0,.5),tough=new FishingChallenge(0,rare,.3,.36,0,.5,.12)
  assert.ok(Math.abs(tough.speed/plain.speed-.88)<1e-9);assert.equal(tough.tolerance,plain.tolerance)
  assert.equal(new FishingChallenge(0,rare,.3,.36,0,.5,9).speed,tough.speed)
 }
})
test('equipped tackle is described in six digits and starter gear in none',()=>{
 const home=settlement(null);home.miles=9000
 assert.deepEqual(gearOf(home),starterGear);assert.equal(gearCode(gearOf(home)),undefined)
 buyRod(home,'comet');for(const [slot,id] of [['reel','master'],['line','stardust'],['float','pearl']])assert.ok(changeTackle(home,slot,id,true))
 const code=gearCode(gearOf(home));assert.equal(code,'633300');assert.deepEqual(readGear(code),gearOf(home))
 for(const bad of ['000000','833300','63330','6333000','63x300',633300,null])assert.equal(validGear(bad),false,String(bad))
 assert.deepEqual(readGear('999999'),starterGear);assert.equal(tackle.line.length,4)
})
test('friends receive your tackle with a rod or net in hand and nothing else',()=>{
 const pose={role:2,zone:'home',seed:1,x:0,y:0,z:0,yaw:0,wave:false,action:'',age:0,tool:'rod',gear:'633300'}
 assert.equal(publicPose(pose).gear,'633300')
 assert.equal('gear' in publicPose({...pose,tool:'axe'}),false)
 assert.equal('gear' in publicPose({...pose,gear:'999999'}),false)
 assert.equal(readPose({...pose},0)?.gear,'633300')
 for(const bad of [{gear:'999999'},{tool:''},{gear:7}])assert.equal(readPose({...pose,...bad},0),null)
})
