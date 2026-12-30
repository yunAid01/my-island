import assert from 'node:assert/strict'
import test from 'node:test'
import {fruitTree} from '../../../src/render/trees/fruits.ts'
import {Scene} from 'three'
import {settlement} from '../../../src/world/land/settlement.ts'
import {orchardAction,fruitTrees} from '../../../src/world/farming/orchard.ts'
import {orchardView} from '../../../src/render/farming/orchard-view.ts'
import {orchardPage,treeSale} from '../../../src/render/farming/orchard-page.ts'

test('seed shop, planting prompts and orchard timers follow the saved trees',()=>{
 const home=settlement(null)
 for(const [i,f] of fruitTrees.entries()){
  assert.match(treeSale(home),new RegExp(f.name+' 씨앗'))
  assert.match(treeSale(home),new RegExp('orchard-buy'+i))
 }
 assert.match(orchardPage(home,0,0),/과수원 만들기/)
 orchardAction(home,'buy',0,2,0)
 assert.match(orchardPage(home,2,0),/복숭아 심기/)
 orchardAction(home,'plant',5,2,0)
 assert.match(orchardPage(home,2,59999),/4분 1초/)
 assert.match(orchardPage(home,2,300000),/orchard-pick5/)
 home.axe=true
 orchardAction(home,'chop',5,2,300000)
 assert.match(orchardPage(home,2,300000),/다시 자라는 중 · 1시간/)
 assert.match(orchardPage(home,2,301000),/59분 59초/)
})

test('fruit appears at maturity, falls away after picking and the stump regrows at exactly one hour',()=>{
 const home=settlement(null),scene=new Scene(),draw=orchardView(scene)
 home.axe=true
 draw(undefined,0)
 assert.equal(scene.getObjectByName('my-orchard').visible,false)
 home.miles=2000;orchardAction(home,'create',0,0,0);orchardAction(home,'expand',0,0,0)
 for(const i of fruitTrees.keys()){
  orchardAction(home,'buy',0,i,0)
  orchardAction(home,'plant',i,i,0)
 }
 const mesh=()=>scene.getObjectByName('orchard-tree-0'),ripe=()=>mesh().geometry===fruitTree(0).full
 draw(home.orchard,60_000)
 assert.equal(ripe(),false)
 draw(home.orchard,180_000)
 assert.equal(ripe(),true)
 const last=mesh()
 orchardAction(home,'pick',0,0,180_000)
 draw(home.orchard,180_001)
 assert.equal(ripe(),false)
 orchardAction(home,'chop',0,0,190_000)
 draw(home.orchard,3_789_999)
 assert.equal(scene.getObjectByName('orchard-stumps').count,1)
 draw(home.orchard,3_790_000)
 assert.equal(scene.getObjectByName('orchard-stumps').count,0)
 assert.equal(ripe(),true)
 assert.equal(mesh(),last)
})

test('expansion visibly opens the new orchard in stages and restores all plots on rejoin',()=>{
 const home=settlement(null),scene=new Scene(),draw=orchardView(scene)
 home.miles=500
 orchardAction(home,'create',0,0,1)
 draw(home.orchard,1)
 const visible=()=>scene.getObjectByName('north-orchard').children.filter(g=>g.visible).length
 assert.equal(visible(),0)
 assert.match(orchardPage(home,0,1),/orchard-expand/)
 orchardAction(home,'expand',0,0,2)
 draw(home.orchard,1500,-1,'orchard',1.5)
 assert.ok(visible()>0&&visible()<6)
 assert.equal(scene.getObjectByName('orchard-worksite').visible,true)
 draw(home.orchard,4000)
 assert.equal(visible(),6)
 assert.equal(scene.getObjectByName('orchard-worksite').visible,false)
 assert.doesNotMatch(orchardPage(home,0,1),/orchard-expand/)
})
