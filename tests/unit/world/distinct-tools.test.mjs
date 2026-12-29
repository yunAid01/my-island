import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {islandIds,tiers} from '../../../src/world/gear-dungeon/gear.ts'
import {craftKinds,specialty,craftSpecialty} from '../../../src/world/gear-dungeon/specialty-craft.ts'
import {insectCatch,scoopCatch,mineOre} from '../../../src/world/gear-dungeon/distinct-tools.ts'
import {fish,canCatch} from '../../../src/world/fishing/catalog/fishing.ts'
import {specialtyModel} from '../../../src/render/gear-dungeon/specialty-model.ts'
const c=(island,kind,tier=10)=>({island,kind,tier})
test('720 appended recipes retain legacy IDs and ownership',()=>{
 const catalog=islandIds.flatMap(island=>craftKinds.flatMap(kind=>tiers.map(tier=>specialty({island,kind,tier}))))
 assert.equal(new Set(catalog.map(x=>x.id)).size,720)
 assert.equal(specialty(c('deep','net')).id,'pilot-specialty:deep:net:10')
 const seed={worldId:'a',owner:'a',revision:0,miles:2000,resources:{deep:10},milestones:['deep:craft:10'],owned:['pilot-specialty:deep:net:10'],equipped:{net:'pilot-specialty:deep:net:10'}}
 const added=craftSpecialty(seed,{worldId:'a',actor:'a',revision:0},c('deep','scoop-net'))
 assert.ok(added.owned.includes(seed.owned[0]));assert.equal(added.equipped.net,seed.equipped.net)
})
test('separate tool behaviors; protected catch gates preserved',()=>{
 const amazon={region:'amazon',weather:'rain',hour:12},deep={region:'deep',weather:'clear',hour:12},lava={region:'lava',weather:'heat',hour:12}
 assert.equal(insectCatch(c('amazon','insect-net'),amazon,true,.65).caught,true)
 assert.equal(insectCatch(c('amazon','net'),amazon,true,.65).caught,false)
 assert.equal(insectCatch(c('amazon','insect-net'),amazon,false,0).caught,false)
 const common=fish.find(f=>f.region==='deep'&&f.period!=='rare'&&canCatch(f.name,'basic','net'))
 const rare=fish.find(f=>f.region==='deep'&&f.period==='rare')
 assert.ok(common&&rare)
 assert.equal(scoopCatch(c('deep','scoop-net'),deep,common.name,.6).caught,true)
 assert.equal(scoopCatch(c('deep','scoop-net'),deep,rare.name,0).caught,false)
 assert.equal(scoopCatch(c('deep','insect-net'),deep,common.name,.6).caught,false)
 assert.equal(mineOre(c('lava','pickaxe'),lava,1,.1).units,2)
 assert.equal(mineOre(c('lava','shovel'),lava,1,.1).units,1)
 assert.equal(mineOre(c('lava','pickaxe'),lava,1,0,false).units,0)
})
test('72 grounded bounded actual models',()=>{
 const scene=new T.Scene()
 for(const island of islandIds)for(const kind of ['insect-net','scoop-net','pickaxe'])for(const tier of [1,5,10]){
  const model=specialtyModel(scene,c(island,kind,tier)),b=new T.Box3().setFromObject(model)
  assert.ok(Math.abs(b.min.y)<.001&&b.max.y>1&&b.max.y<4);let n=0
  model.traverse(o=>{if(o instanceof T.Mesh)n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o instanceof T.InstancedMesh?o.count:1)})
  assert.ok(n>0&&n<40000);scene.remove(model)
 }
})
