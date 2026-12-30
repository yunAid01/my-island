import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Box3} from 'three'
import {whaleEncounterView,whaleModel} from '../../src/render/sea/whale-view.ts'
import {whaleCatalog} from '../../src/world/nature/whale-sightings.js'
test('whale model finite, elongated body, articulated tail and short nonlethal view sequence',()=>{
 for(const spec of whaleCatalog){const model=whaleModel(spec),bounds=new Box3().setFromObject(model.root);assert.ok(bounds.max.z-bounds.min.z>spec.size*.8);assert.ok(Number.isFinite(bounds.min.y));model.pose(0);const q=model.tail.quaternion.clone();model.pose(.4);assert.ok(model.tail.quaternion.angleTo(q)>.1)}
 const scene=new Scene(),v=whaleEncounterView(scene),site={x:10,y:-1.96,z:12,yaw:0},spec=whaleCatalog[0]
 assert.ok(v.start(spec,site,0));assert.equal(v.start(spec,site,0),false);assert.ok(v.frame(.8));const y=v.root.position.y
 assert.ok(v.frame(3));assert.ok(v.root.position.y>y);assert.equal(v.frame(6.3),false);assert.equal(v.root.visible,false)
})
