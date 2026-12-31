import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Nibbles,temperOf} from '../../../../src/world/fishing/encounter/nibbles.ts'
const many=(temper,gear)=>Array.from({length:200},(_,i)=>new Nibbles(10,i/200,temper,gear))
test('a fish tastes the bait at most four times before it takes it, and friends never see more than six seconds of waiting',()=>{
 for(const [temper,counts] of [['plain',[0,1,2,3,4]],['rare',[2,3,4]],['legend',[3,4]]]){
  const all=many(temper)
  for(const c of all){
   assert.ok(c.bite-c.start-.7<5.6&&c.bite-c.start>=1.8)
   const steps=[c.start+.7,...c.taps,c.bite];for(let i=1;i<steps.length;i++)assert.ok(steps[i]-steps[i-1]>=.39)
   assert.equal(c.feints.length,c.taps.length)
  }
  assert.deepEqual([...new Set(all.map(c=>c.taps.length))].sort(),counts)
  assert.equal(all.some(c=>c.feints.includes(1)),temper!=='plain','only rare fish tug hard to fool you')
 }
})
test('the rarer the fish, the shorter the plunge; gear helps but never removes the difference',()=>{
 for(const gear of [{},{hold:.5},{hold:99,aim:99}]){
  const [plain,rare,legend]=['plain','rare','legend'].map(t=>new Nibbles(0,.3,t,gear).window)
  assert.ok(plain>rare&&rare>legend&&legend>=.4&&plain<=2.17)
 }
 assert.deepEqual([temperOf(false,true),temperOf(true),temperOf(true,true)],['plain','rare','legend'])
})
test('only one press on the plunge lands it; a press on a nibble scares it off',()=>{
 for(const temper of ['plain','rare','legend'])for(let i=0;i<200;i++){
  const press=at=>{const c=new Nibbles(0,i/200,temper),r=c.strike(at(c));assert.equal(c.strike(c.bite+.1),'idle');return r}
  for(const early of [()=>.2,c=>c.taps[0]??c.bite-.05,c=>c.bite-.01])assert.equal(press(early),'early')
  assert.equal(press(c=>c.bite),'caught');assert.equal(press(c=>c.bite+c.window-.01),'caught');assert.equal(press(c=>c.bite+c.window+.01),'late')
 }
 assert.equal(new Nibbles(0,NaN,'rare',{hold:NaN,hurry:NaN,calm:NaN}).phase(.1),'cast')
})
test('the shadow comes in without jumping, touches the bait on every taste and is there for the plunge',()=>{
 for(const c of [...many('plain'),...many('legend',{hurry:.45,calm:.6})]){
  let before=c.shadow(c.start+.7).near;assert.ok(before<.01)
  for(let t=c.start+.7;t<c.bite+.3;t+=1/60){const {near}=c.shadow(t);assert.ok(near>=0&&near<=1&&Math.abs(near-before)<.08);before=near}
  for(const [i,t] of c.taps.entries()){assert.ok(c.shadow(t).near>.999);assert.equal(c.shadow(t).tap,0);assert.equal(c.shadow(t).feint,c.feints[i])}
  assert.equal(c.shadow(c.bite).near,1)
 }
})
