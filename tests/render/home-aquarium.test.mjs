import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {fish,record} from '../../src/world/fishing/catalog/fishing.ts'
import {mainHomes} from '../../src/world/homes/main-homes.ts'
import {housePlan} from '../../src/world/homes/house-plan.ts'
import {homeTankView} from '../../src/render/homes/home-tank-view.ts'
import {aquariumInfo,tankSnapshot,otherHouseAquarium} from '../../src/render/homes/home-aquarium.ts'
import {transferTank} from '../../src/world/homes/home-tank.ts'
const name=fish[0].name,second=fish[1].name
test('only the authenticated role can mutate its own aquarium; visitor sees the claimed live display without write access',()=>{
 for(const owner of [0,1,2,3]){const p={state:{role:owner%2,fish:{}},ready:()=>true,locked:()=>false};record(p.state.fish,name,20);assert.ok(transferTank(p.state,'deposit',name));assert.deepEqual(tankSnapshot(p),[name]);assert.deepEqual(aquariumInfo(owner,owner,p),{tank:[name],editable:true});
 for(const visitor of [0,1,2,3].filter(n=>n!==owner)){assert.deepEqual(aquariumInfo(owner,visitor,p,{role:owner,homeTank:[name]}),{tank:[name],editable:false});assert.deepEqual(aquariumInfo(owner,visitor,p),{tank:undefined,editable:false});assert.deepEqual(aquariumInfo(owner,visitor,p,{role:visitor,homeTank:[name]}),{tank:undefined,editable:false})}
 p.locked=()=>true;assert.equal(aquariumInfo(owner,owner,p).editable,false)
 }
})
test('wall display renders real stored species once each, remains bounded and does not claim a floor tile',()=>{
 const scene=new Scene(),plan=housePlan(0),view=homeTankView();view.attach(scene,plan.depth);view.set([name,name,second]);const swimmers=view.root.children.filter(c=>c.name==='personal-tank-fish');assert.equal(swimmers.length,3);assert.deepEqual(swimmers.map(s=>s.userData.species),[name,name,second]);const first=swimmers[0];view.set([name,name,second]);assert.equal(view.root.children.find(c=>c.name==='personal-tank-fish'),first);view.tick(1);assert.ok(first.position.x<.6);assert.equal(view.root.parent,scene);assert.ok(plan.clear(0,plan.far+1));view.set(undefined);assert.equal(view.root.userData.available,false);assert.equal(view.root.children.some(c=>c.name==='personal-tank-fish'),false);view.detach();assert.equal(view.root.parent,null)
})

test('cross-pair door preview is available for every other-pair owner and does not override pair doors',()=>{for(const viewer of [0,1,2,3])for(const {role,door} of mainHomes)assert.equal(otherHouseAquarium(viewer,door.x,door.z),Math.floor(role/2)!==Math.floor(viewer/2)?role:undefined)})
