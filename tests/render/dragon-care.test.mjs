import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {plazaDragon} from '../../src/render/plaza/plaza-dragon.ts'
import {contactShade} from '../../src/render/sky/daylight.ts'

const part=(pet,name)=>pet.root.getObjectByName(name)

test('the heart and star are local to one dragon and reusable after a costume change',()=>{
 const pet=plazaDragon(new Scene()),mirror=plazaDragon(new Scene())
 for(const look of ['base','bunny','sheep']){
  pet.dress(look)
  pet.react('pet')
  pet.move(.4,0,.4)
  const heart=part(pet,'dragon-heart')
  assert.ok(heart.visible)
  assert.ok(!part(mirror,'dragon-heart')?.visible)
  pet.react('snack')
  pet.move(.6,0,.2)
  const star=part(pet,'dragon-snack')
  assert.ok(!heart.visible&&star.visible)
  assert.ok(star.position.z>.54)
  pet.move(1,0,.4)
  assert.ok(star.position.z<.5)
  pet.move(1.25,0,.25)
  assert.ok(!star.visible)
  pet.move(2.25,0,1)
  pet.react('pet')
  pet.move(2.65,0,.4)
  assert.equal(part(pet,'dragon-heart'),heart)
  pet.react('snack')
  pet.move(2.95,0,.3)
  assert.equal(part(pet,'dragon-snack'),star)
 }
})

test('play lifts the whole rig, shrinks the contact shadow and returns exactly to the ongoing gait',()=>{
 for(const mode of ['walk','fly','free']){
  const pet=plazaDragon(new Scene()),control=plazaDragon(new Scene())
  for(const dragon of [pet,control]){
   dragon.mode(mode)
   dragon.dress('bunny')
   contactShade(dragon.root,1.3)()
   for(let i=0;i<150;i++)dragon.move(i/60,.03,1/60)
  }
  pet.react('play')
  for(let i=0;i<110;i++){
   for(const dragon of [pet,control]){
    dragon.move(2.5+i/60,.03,1/60)
    dragon.root.updateMatrixWorld()
   }
   if(i===22){
    assert.ok(part(pet,'dragon-flight').position.y>part(control,'dragon-flight').position.y+.18)
    assert.ok(part(pet,'contact-shade').scale.x<part(control,'contact-shade').scale.x)
   }
  }
  assert.equal(pet.mode(),mode)
  for(const name of ['dragon-flight','dragon-tail','dragon-horns','wing-left','right','bunny-hood','contact-shade']){
   assert.deepEqual(part(pet,name).matrixWorld.elements,part(control,name).matrixWorld.elements)
  }
 }
})
