import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector2,Vector3} from 'three'
import {hollowRules} from '../../src/world/hollow.ts'
import {hollow} from '../../src/render/hollow.ts'
import {ids} from '../../src/world/terrain.ts'

test('combat samples exact weapon contact once, a tell can be evaded and a counter receives bonus damage',()=>{
 const game=hollowRules('sky','sword')
 assert.equal(game.attack(),true)
 assert.equal(game.attack(),false)
 game.advance(.254)
 assert.equal(game.status().foe,6)
 game.advance(.255)
 assert.equal(game.status().foe,4)
 game.advance(1.7)
 assert.match(game.status().tip,/회피/)
 assert.ok(game.dodge())
 assert.equal(game.dodge(),false)
 game.advance(2.25)
 assert.equal(game.status().hp,6)
 assert.ok(game.attack())
 game.advance(2.51)
 assert.equal(game.status().foe,1)
})

test('time jumps do not drop incoming blows and a finished round cannot be resurrected',()=>{
 const game=hollowRules('moon','spear')
 game.advance(100)
 assert.equal(game.status().result,'lose')
 assert.equal(game.status().hp,0)
 assert.equal(game.attack(),false)
 assert.equal(game.dodge(),false)
 game.advance(105)
 assert.equal(game.status().result,'lose')
 assert.throws(()=>hollowRules('home','sword'))
 assert.throws(()=>hollowRules('moon','axe'))
})

test('on every island sword and spear can clear three waves through timed attacks and dodges',()=>{
 for(const id of ids.slice(1))for(const tool of ['sword','spear']){
  const game=hollowRules(id,tool),seen=new Set()
  for(let i=0;i<1200;i++){
   game.advance(i*.05)
   const s=game.status()
   seen.add(s.name)
   if(s.result!=='play')break
   if(game.sample().until<.38)game.dodge()
   else game.attack()
  }
  const final=game.status()
  assert.equal(final.result,'win',id+tool)
  assert.equal(seen.size,3)
  assert.equal(final.wave,3)
  assert.equal(final.foe,0)
  assert.equal(game.attack(),false)
 }
})

test('all eight theatres compose both fighters inside the mobile play area and release their own terrain',()=>{
 const sizes=new Vector2(390,844),themes=new Set()
 for(const [i,id] of ids.slice(1).entries()){
  const battle=hollow(id,i%2,i%2?'spear':'sword')
  let draws=0,released=0
  const renderer={getSize:v=>v.copy(sizes),render(scene,camera){
   draws++
   scene.updateMatrixWorld(true)
   camera.updateMatrixWorld(true)
   const arena=scene.getObjectByName('hollow-stage')
   if(draws===1)arena.geometry.addEventListener('dispose',()=>released++)
   themes.add(arena.geometry.getAttribute('position').count)
   for(const name of ['portrait-head','torso']){
    let model
    scene.traverseVisible(o=>{if(o.name===name&&!model)model=o})
    assert.ok(model.getWorldScale(new Vector3()).x>.09,id+name+' should have a visible silhouette')
    const p=model.getWorldPosition(new Vector3()).project(camera)
    assert.ok(Math.abs(p.x)<.9&&Math.abs(p.y)<.48,id+name)
   }
  }}
  sizes.set(390,844);battle.draw(renderer,8)
  battle.attack()
  sizes.set(1280,800);battle.draw(renderer,8.255)
  battle.dispose();battle.dispose()
  battle.draw(renderer,9)
  assert.equal(draws,2)
  assert.equal(released,1)
 }
 assert.ok(themes.size>=6)
})
