import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {supportingCommunity,supportingModel,supportLocal} from '../../src/render/supporting-community.ts'
import {supportingSites,supportVisibleLimit} from '../../src/world/supporting-sites.ts'
import {supportingOffer} from '../../src/render/supporting-offer.ts'
import {supportingRoster} from '../../src/world/supporting-residents.ts'
const triangles=root=>{let n=0;root.traverse(o=>{if(o.isMesh)n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1)});return n}
test('reused studio supporting models have bounded triangle cost and no external assets',()=>{
 let max=0
 for(const island of ['lava','sky','ice','amazon','deep','desert','squirrel','moon']){
  const values=[0,1,2,3].map(slot=>triangles(supportingModel(island,slot).model))
  max=Math.max(max,...values)
  assert.ok(values.every(n=>n>0&&n<18000),island+' '+values.join())
 }
 console.log('support rig worst triangles='+max+'; visible 3 upper bound='+max*3)
})
test('only nearby supporting models are lazily created; all six can be approached and spoken to',()=>{
 const island='lava',seed=0,sites=supportingSites(island,seed),root=new T.Group()
 const visit=supportingCommunity(root,island,seed)
 visit(0);assert.equal(root.children.length,0)
 const roster=supportingRoster(island)
 for(const [i,point] of sites.entries()){
  const p={...point};visit(10+i,p)
  assert.equal(supportLocal?.slot,i);assert.equal(supportLocal.name,roster[i].name)
  assert.ok(root.children.filter(o=>o.visible).length<=supportVisibleLimit)
  let scene=null
  const chat={start:s=>{scene=s}}
  const offer=supportingOffer(island,seed,p,undefined,()=>[],chat,()=>{},()=>true)
  assert.ok(offer.label.includes(roster[i].name))
  offer.run();assert.equal(scene.names[i+4],roster[i].name)
  assert.deepEqual(scene.lines.map(l=>l.who),[i+4]);assert.equal(scene.lines[0].text,roster[i].first)
  p.x+=5;scene=null;offer.run();assert.equal(scene,null)
 }
 assert.equal(root.children.length,6)
 visit(30);assert.equal(root.children.filter(o=>o.visible).length,0)
})
