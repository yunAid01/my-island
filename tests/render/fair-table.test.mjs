import test from 'node:test'
import assert from 'node:assert/strict'
import {stickers,portrait,dice,cardBack} from '../../src/render/fair/fair-toys.ts'
import {raceSpot,raceSteps} from '../../src/render/fair/fair-track.ts'
import {finish,jumps} from '../../src/world/fair/fair-table.ts'

test('the eight original memory stickers and reverse can be reused without SVG id collisions',()=>{
 assert.equal(stickers.length,8)
 assert.equal(new Set(stickers).size,8)
 const art=stickers.map((_,i)=>portrait(i))
 assert.equal(new Set(art).size,8)
 for(const icon of [...art,cardBack]){
  assert.match(icon,/^<svg /)
  assert.match(icon,/<path/)
  assert.doesNotMatch(icon,/id=|href=|<image/)
 }
 assert.ok(!art.includes(cardBack))
 for(let n=1;n<=6;n++)assert.equal(dice(n).match(/<circle/g).length,n)
})

test('race animation follows consecutive adjacent squares even for a shortcut or a setback',()=>{
 const seen=new Set()
 for(let i=0;i<=finish;i++){
  const {x,y}=raceSpot(i)
  assert.ok(x>0&&y>0&&x<100&&y<100)
  assert.ok(!seen.has(x+' '+y));seen.add(x+' '+y)
  if(i){
   const prev=raceSpot(i-1)
   assert.equal(Math.abs(prev.x-x)+Math.abs(prev.y-y),20)
  }
 }
 for(const [index,change] of Object.entries(jumps)){
  const land=Number(index),end=land+change
  const steps=raceSteps(land-1,end,change)
  assert.equal(steps[0],land)
  assert.equal(steps.at(-1),end)
  assert.equal(steps.length,1+Math.abs(change))
 }
 assert.deepEqual(raceSteps(finish-1,finish,0),[finish])
})
