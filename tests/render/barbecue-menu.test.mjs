import assert from 'node:assert/strict'
import test from 'node:test'
import {skewers,startGrill,flipGrill} from '../../src/world/plaza/barbecue.ts'
import {grillPrompt,skewerArt} from '../../src/render/plaza/barbecue-menu.ts'

test('picnic shows distinct skewer drawings and direct cues for both sides',()=>{
 assert.equal(new Set(skewers.map(s=>skewerArt(s.id))).size,skewers.length)
 for(const recipe of skewers){
  assert.match(skewerArt(recipe.id),/^<svg .*aria-hidden="true".*<\/svg>$/s)
  const fresh=startGrill(recipe,10),turn=10+recipe.seconds*.8
  assert.equal(grillPrompt(fresh,10).enabled,false)
  assert.match(grillPrompt(fresh,turn).label,/뒤집기/)
  assert.equal(grillPrompt(fresh,turn).enabled,true)
  const back=flipGrill(fresh,turn)
  assert.equal(grillPrompt(back,turn).enabled,false)
  assert.match(grillPrompt(back,turn+recipe.seconds*.8).label,/먹기/)
  assert.equal(grillPrompt(back,turn+recipe.seconds*.8).enabled,true)
  for(const side of [fresh,back]){
   assert.equal(grillPrompt(side,1000).enabled,true)
   assert.match(grillPrompt(side,1000).label,/다시/)
  }
 }
})
