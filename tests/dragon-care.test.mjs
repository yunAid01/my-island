import test from 'node:test'
import assert from 'node:assert/strict'
import {dragonCare} from '../src/world/pets/dragon-care.ts'

test('a nuzzle closes the eyes then releases even under repeated input',()=>{
 const pet=dragonCare(),other=dragonCare()
 pet.react('pet')
 assert.ok(pet.advance(.42).nuzzle>.8)
 pet.react('pet')
 assert.equal(pet.advance(1.4),undefined)
 assert.equal(other.advance(.4),undefined)
})

test('the star reaches the mouth before chewing, then disappears',()=>{
 const pet=dragonCare()
 pet.react('snack')
 const offering=pet.advance(.2)
 assert.ok(offering.star>0 && offering.approach<.5)
 assert.equal(offering.chew,0)
 const bite=pet.advance(.64)
 assert.equal(bite.approach,1)
 assert.equal(bite.star,0)
 assert.ok(bite.chew>0)
 assert.equal(pet.advance(2),undefined)
})

test('play carries one pending choice to touchdown without snapping out of the air',()=>{
 const pet=dragonCare()
 pet.react('play')
 assert.ok(pet.advance(.38).hop>.18)
 pet.react('snack')
 pet.react('pet')
 assert.ok(pet.advance(.01).hop>.18)
 const next=pet.advance(.72)
 assert.equal(next.hop,0)
 assert.ok(next.nuzzle>.8)
 assert.equal(next.star,0)
})

test('play has two diminishing arcs and finishes consistently across frame rates',()=>{
 for(const hz of [25,60,120]){
  const pet=dragonCare(),heights=[]
  pet.react('play')
  for(let i=0;i<2*hz;i++){
   const pose=pet.advance(1/hz)
   if(pose?.hop>0)heights.push([i/hz,pose.hop])
  }
  assert.ok(Math.max(...heights.filter(([t])=>t<.69).map(([,h])=>h))>.18)
  const second=Math.max(...heights.filter(([t])=>t>.74).map(([,h])=>h))
  assert.ok(second>.09 && second<.17)
  assert.equal(pet.advance(.01),undefined)
 }
})
