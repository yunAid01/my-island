import test from 'node:test'
import assert from 'node:assert/strict'
import {buyYardProp,placeYardProp,retrieveYardProp,yardBag,validYardBag} from '../../../src/app/local-yard-inventory.ts'
const site=(id='site1')=>({id,x:171,z:90,y:1,w:2,d:1})
test('one paid personal yard token may be placed exactly once, retrieved by owner and moved without repurchase',()=>{
 let s={decor:[]};const p=buyYardProp(s,'a','bench','token-1');assert.equal(p.price,25);s=p
 assert.equal(yardBag(s,'b').length,0);assert.equal(placeYardProp(s,'b','token-1',site(),0),null)
 s=placeYardProp(s,'a','token-1',site(),Math.PI/4);assert.equal(s.decorBag.length,0);assert.equal(s.decor[0].yaw,Math.PI/4)
 assert.equal(placeYardProp(s,'a','token-1',site('site2'),0),null);assert.equal(buyYardProp(s,'a','bench','token-1'),null);assert.equal(retrieveYardProp(s,'b','site1'),null)
 s=retrieveYardProp(s,'a','site1');assert.equal(s.decor.length,0);assert.equal(yardBag(s,'a')[0].id,'token-1');assert.equal(retrieveYardProp(s,'a','site1'),null)
 s=placeYardProp(s,'a','token-1',site('site2'),Math.PI/2);assert.equal(s.decor.length,1);assert.equal(s.decor[0].token,'token-1')
})
test('legacy placements remain, recovery creates only one reusable prop and bad token kinds are rejected',()=>{
 let s={decor:[{site:site(),kind:'tree',yaw:0,owner:'a'}]};assert.equal(retrieveYardProp(s,'b','site1'),null);s=retrieveYardProp(s,'a','site1');assert.equal(s.decorBag[0].id,'legacy:site1')
 assert.equal(buyYardProp(s,'a','dock','x'),null)
 const t=validYardBag([...s.decorBag,...s.decorBag,{id:'x',owner:'no',kind:'bench'}]);assert.equal(t.length,1)
})
