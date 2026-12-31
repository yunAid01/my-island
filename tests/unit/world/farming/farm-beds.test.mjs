import test from 'node:test'
import assert from 'node:assert/strict'
import {farmCenters,farmHalf,farmSoil,meadowFrom,nearestBed,workPlot} from '../../../../src/world/farming/farm-beds.ts'
import {farmFields,onFarm} from '../../../../src/world/farming/fields.ts'
import {moveOffFarm} from '../../../../src/world/farming/farm-move.ts'
import {haveSeed} from '../../../../src/world/farming/meadow.ts'
import {nearOrchard} from '../../../../src/world/farming/orchard.ts'
import {validFreePlots} from '../../../../src/world/farming/free-farm-save.js'
import {settlement} from '../../../../src/world/land/settlement.ts'

test('all thirty-six beds lie on one farm below the orchard, none on another',()=>{
 assert.equal(farmCenters.length,36)
 for(const [i,[x,z]] of farmCenters.entries()){
  assert.ok(onFarm(x-1.15,z-1.15)&&onFarm(x+1.15,z+1.15)&&!nearOrchard(x,z))
  assert.ok(farmFields.some(f=>Math.abs(x-f.x)+1.15<f.half&&Math.abs(z-f.z)+1.15<6))
  assert.ok(farmCenters.every(([u,v],j)=>i===j||Math.abs(u-x)>2.4||Math.abs(v-z)>2.8))
  assert.equal(nearestBed(x+.4,z-.4),i)
 }
 assert.deepEqual([farmHalf(false).length,farmHalf(true).length],[20,16])
})
test('saved beds keep their numbers and crops, and land not bought yet is missing',()=>{
 const s=settlement(null)
 s.plots[9]={crop:2,watered:5,dug:true}
 s.meadow={beds:Array(24).fill(null),rails:[]};s.meadow.beds[3]={crop:3,watered:-1,dug:true}
 const soil=farmSoil(s)
 assert.equal(soil[9],s.plots[9]);assert.equal(soil[meadowFrom+3],s.meadow.beds[3])
 assert.equal(soil[24],undefined)
 s.eastFarm=true;assert.equal(farmSoil(s)[24].dug,false)
})
test('own beds spend a seed, bought on the spot when the bag has none; the shared row is free',()=>{
 const s=settlement(null);s.miles=9
 for(const i of [0,4])s.plots[i].dug=true
 assert.ok(workPlot(s,{type:'plant',i:0,crop:1},1));assert.equal(s.miles,9)
 assert.equal(workPlot(s,{type:'plant',i:4,crop:1},1),false);assert.equal(s.plots[4].crop,-1)
 assert.equal(haveSeed(s,3),false);assert.equal(s.miles,9)
 assert.ok(haveSeed(s,1)&&workPlot(s,{type:'plant',i:4,crop:1},1))
 assert.deepEqual([s.miles,s.seeds[1],s.plots[4].crop],[1,0,1])
})
test('private beds where the farm now stands move to the nearest lawn with their crops, once',()=>{
 const s=settlement(null)
 s.freePlots=Array.from({length:12},(_,i)=>({region:'home',seed:0,x:-33+3*(i%6),z:15+3*Math.floor(i/6),crop:i%4,watered:i,dug:true}))
 const before=s.freePlots.map(p=>[p.crop,p.watered])
 assert.equal(moveOffFarm(s),12)
 assert.ok(validFreePlots(s.freePlots)&&s.freePlots.every(p=>!onFarm(p.x,p.z,1.2)))
 assert.deepEqual(s.freePlots.map(p=>[p.crop,p.watered]),before)
 assert.equal(moveOffFarm(s),0)
})
