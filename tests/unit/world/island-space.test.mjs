import test from 'node:test'
import assert from 'node:assert/strict'
import {walkingGround} from '../../../src/world/journey.ts'
import {capeGap,capes} from '../../../src/world/homestead/capes.ts'
import {roadBridges,roadDeck} from '../../../src/world/homestead/roads.ts'
import {freeGround} from '../../../src/world/village-decor.ts'

// Same 2 m survey on 68b044e, in square metres. Count walking surfaces including
// piers and platforms, before movable furniture and temporary obstructions.
test('more room on each home shore and half as much again on the middle island',()=>{
 const before=[31096,2684,2824,2764,2612],area=before.map(()=>0)
 for(let x=-195;x<=195;x+=2)for(let z=-190;z<=190;z+=2){
  if(walkingGround('home',0,x,z)===null)continue
  const i=capeGap(x,z)>-3?capes.findIndex(c=>Math.hypot(c.x-x,c.z-z)<66)+1:0
  area[i]+=4
 }
 assert.ok(Math.abs(area[0]/before[0]-1.5)<.02,area.join(','))
 for(let i=1;i<5;i++)assert.ok(area[i]>=before[i]*1.25,area.join(','))
})

test('new lawns connect to the existing hill and both harbour neighbourhoods',()=>{
 for(const line of [[[-48,-120],[-118,-120]], [[-48,64],[-60,92],[-72,130],[-114,134]], [[76,98],[83,119],[100,135],[127,145]]]){
  for(let i=1;i<line.length;i++){
   const [a,b]=line[i-1],[c,d]=line[i]
   let last
   for(let j=0;j<=200;j++){
    const x=a+(c-a)*j/200,z=b+(d-b)*j/200,y=walkingGround('home',0,x,z)
    assert.ok(y!==null&&(last===undefined||Math.abs(last-y)<.35),[x,z,y].join(','))
    last=y
   }
  }
  assert.ok(freeGround(...line.at(-1)),line.at(-1).join(','))
 }
 // Keep a channel around the jetty, the lighthouse, and between the four homes.
 for(const [x,z] of [[68.6,112],[78,-99],[0,149],[-116,12],[116,11],[-116,-87],[128,126]])
  assert.equal(walkingGround('home',0,x,z),null,[x,z].join(','))
})

test('each home moved out to sea and still has a continuous deck across the strait',()=>{
 for(const c of capes)assert.ok(Math.abs(c.x)>=133&&Math.abs(c.z)>=47)
 const bridges=roadBridges()
 assert.equal(bridges.length,4)
 for(const {line} of bridges){
  for(const [x,z] of line)assert.ok(Number.isFinite(roadDeck(x,z)),x+','+z)
 }
})
