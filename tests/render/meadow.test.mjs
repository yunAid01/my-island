import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {meadowView} from '../../src/render/farming/meadow.ts'
import {farmPage} from '../../src/render/farming/farm-page.ts'
import {meadowFrom} from '../../src/world/farming/farm-beds.ts'
import {bedSites,railSites,turnRail,tend} from '../../src/world/farming/meadow.ts'
import {settlement} from '../../src/world/land/settlement.ts'
import {span,rise} from '../../src/world/harbor/harbor.ts'

const page=(s,slot,button)=>farmPage({s,plots:s.plots,slot,seed:0,now:1,scope:'private',online:false,button})
test('the eastern squares are marked out and offered to everybody',()=>{
 const scene=new Scene(),s=settlement(null);meadowView(scene)(undefined,0,0)
 assert.ok(scene.getObjectByName('east-pins').visible)
 const html=farmPage({s,plots:s.plots,slot:0,seed:0,now:1,scope:'shared',online:true,common:true,button:(id,label)=>id+label})
 assert.ok(html.includes('"cell24"'));assert.ok(html.includes('누구나 심고 거두고'));assert.ok(!/마일 부족|넓히기/.test(html))
})

test('the meadow editor maps each fence and plot to its world position and restores an empty lawn',()=>{
 const scene=new Scene(),s=settlement(null)
 scene.scale.set(span,rise,span)
 const draw=meadowView(scene)
 draw(undefined,0,0)
 const find=name=>scene.getObjectByName(name)
 const at=(node,site)=>assert.ok(node.visible&&node.getWorldPosition(new Vector3()).distanceTo(new Vector3(site.x,0,site.z))<.001)
 const html=[4,0].map(slot=>page(s,slot,(id,label)=>id+label)).join('')
 for(const i of railSites.keys()){
  assert.ok(!find('garden-rail-'+i).visible)
  assert.ok(html.includes('"rail'+i+'"'))
  assert.ok(turnRail(s,i,[]))
 }
 for(const i of bedSites.keys()){
  assert.ok(!find('meadow-'+i))
  assert.ok(html.includes('"cell'+(meadowFrom+i)+'"'))
  assert.ok(tend(s,'dig',i,0,1))
 }
 draw(s.meadow,1,1)
 for(const [i,r] of railSites.entries()){
  at(find('garden-rail-'+i),r)
  assert.ok(turnRail(s,i,[]))
 }
 for(const [i,p] of bedSites.entries()){
  at(find('meadow-'+i),p)
  assert.ok(tend(s,'restore',i,0,2))
 }
 draw(s.meadow,2,2)
 for(const i of railSites.keys())assert.ok(!find('garden-rail-'+i).visible)
 for(const i of bedSites.keys())assert.ok(!find('meadow-'+i).visible)
})
