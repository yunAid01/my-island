import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene} from 'three'
import {carriedTools} from '../../src/render/forge/carried-tools.ts'
import {forgeRecipe,forgeRare,selectRare} from '../../src/world/forge/rare-weapons.ts'
import {toolGuide} from '../../src/render/forge/equip-menu.ts'
import {supplyForge} from '../fixtures/forge-stock.mjs'
import {settlement} from '../../src/world/land/settlement.ts'
import {hollow} from '../../src/render/monsters/hollow.ts'
test('equipping another relic of the same class swaps the held mesh and can be undone',()=>{
 const gear=carriedTools(new Group())
 for(const id of ['lava','moon','lava',undefined]){
  gear.update('sword',1,0,id)
  assert.deepEqual(gear.grip.children.filter(c=>c.visible).map(c=>c.name),[id?'rare-'+id:'atelier-sword'])
 }
 gear.update('spear',1,0,'lava')
 assert.equal(gear.grip.getObjectByName('atelier-spear').visible,true)
 const s=settlement(null)
 const recipe=forgeRecipe('lava');s.wood=recipe.wood;s.miles=recipe.miles;supplyForge(s,['lava'])
 assert.equal(forgeRare(s,'lava',recipe.wins),'')
 assert.match(toolGuide('sword',s).label,/화룡검/)
 selectRare(s,'sword',null)
 assert.equal(toolGuide('sword',s).label,'별빛 검')
})
test('the dungeon carries the crafted spear and uses its life perk',()=>{
 const scene=new Scene()
 const battle=hollow('lava',0,'spear',{scene,x:0,y:0,z:0,roam:true,relic:'squirrel'})
 battle.draw({getSize:v=>v.set(390,800),render(){}},0)
 assert.ok(scene.getObjectByName('rare-squirrel')?.visible)
 assert.equal(battle.status().maxHp,8)
 battle.dispose()
})
