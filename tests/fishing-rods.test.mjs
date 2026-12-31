import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement} from '../src/world/land/settlement.ts'
import {buyRod,equipRod,rodWindow,validRods} from '../src/world/fishing/gear/fishing-rods.ts'
import {Nibbles} from '../src/world/fishing/encounter/nibbles.ts'
import {fish,choose,restore,record} from '../src/world/fishing/catalog/fishing.ts'
import {validProfile} from '../server/profile-state.js'
import {fishGuide} from '../src/world/fishing/catalog/fish-guide.ts'
import {catalog} from '../src/world/wardrobe/bag.ts'

test('old save starts with free basic rod; shop charges once and equipped rods survive reload',()=>{
 const home=settlement(null)
 assert.equal(rodWindow(home),0)
 assert.equal(buyRod(home,'river'),false)
 home.miles=2000
 assert.ok(buyRod(home,'river'))
 assert.equal(home.miles,1820)
 assert.equal(buyRod(home,'river'),false)
 assert.equal(equipRod(home,'ocean'),false)
 assert.ok(buyRod(home,'star'))
 assert.equal(home.miles,720)
 assert.equal(rodWindow(home),.54)
 assert.ok(equipRod(home,'river'))
 assert.equal(rodWindow(settlement(JSON.stringify(home))),.18)
 assert.ok(equipRod(home,'basic'))
 assert.equal(rodWindow(home),0)
 assert.equal(validRods({owned:['river'],equipped:'star'}),false)
 assert.equal(settlement(JSON.stringify({...home,rodRack:{owned:['river'],equipped:'star'}})).rodRack,undefined)
})
test('rod advantage is bounded and extends only the hook strike',()=>{
 const at=(hold,after)=>{const c=new Nibbles(10,0,'plain',{hold});return c.strike(c.bite+after)}
 assert.equal(at(0,1.5),'late');assert.equal(at(.54,1.5),'caught');assert.equal(at(100,2.2),'late')
 for(const hold of [0,.54,100])assert.equal(at(hold,-.01),'early')
})
test('expanded specimens retain old numeric IDs and have valid journal records',()=>{
 assert.equal(fish[0].name,'귤빛돔')
 assert.equal(fish[107].name,'별자리용어')
 assert.equal(fish[108].name,'참돔')
 const f=fish[143],book={}
 record(book,f.name,100)
 assert.deepEqual(restore(JSON.stringify(book)),book)
 const home=settlement(null);home.miles=180;buyRod(home,'river')
 const profile={version:1,role:0,home,fish:book,gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1,yaw:0}}
 assert.ok(validProfile(profile,0))
 home.rodRack.equipped='star';assert.equal(validProfile(profile,0),false)
 const row=catalog(book,[book],'guide')[143]
 assert.equal(fishGuide(row,false).no,'144')
 assert.ok(Array.from({length:100},(_,i)=>choose(f.region,12,i*.2/100,0,'comet')).some(x=>x.name===f.name))
})