import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {settlement} from '../../src/world/land/settlement.ts'
import {furnishings} from '../../src/world/furniture/furniture.ts'
import {aquariumPlace,aquariumPlacement,aquariumSites,buyAquariumAccessory} from '../../src/world/fishing/aquarium/aquarium-accessories.ts'
import {aquariumAccessoryModels} from '../../src/render/harbor-town/aquarium-accessory-models.ts'

test('native local wallet purchases, duplicate unlock, save rollback and owned placement validation',()=>{
 const s=settlement(null);s.miles=1000;assert.equal(buyAquariumAccessory(s,4,()=>false),false);assert.equal(s.miles,1000);assert.equal(s.furniture,undefined)
 assert.equal(buyAquariumAccessory(s,4,()=>true),true);assert.equal(s.miles,1000-furnishings[4].price);assert.deepEqual(s.furniture,[4])
 assert.equal(buyAquariumAccessory(s,4,()=>true),true);assert.equal(s.furniture.length,1)
 assert.equal(aquariumPlace(s,[],1,1),undefined);assert.equal(aquariumPlace(s,[],4,3),undefined)
 assert.deepEqual(aquariumPlacement('[[4,0],[4,0],[1,1],[4,9]]',s),[[4,0]])
 assert.deepEqual(aquariumPlace(s,[[4,0]],4,2),[[4,2]])
 const restored=settlement(JSON.stringify(s));assert.deepEqual(restored.furniture,[4])
})
test('purchased decoration uses the actual existing mesh and rests on the selected tank floor',()=>{
 const root=new T.Group();let stock=[[4,2]];const update=aquariumAccessoryModels(root,()=>stock);update()
 const model=root.getObjectByName('aquarium-owner-style-4');assert.ok(model?.visible);model.updateMatrixWorld(true)
 assert.equal(model.position.x,aquariumSites[2][0]);assert.equal(model.position.z,aquariumSites[2][1]);assert.ok(Math.abs(new T.Box3().setFromObject(model).min.y-.14)<.001)
 stock=[];update();assert.equal(model.visible,false)
})