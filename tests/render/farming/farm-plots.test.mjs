import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {settlement} from '../../../src/world/land/settlement.ts'
import {plotCenters} from '../../../src/world/farming/fields.ts'
import {span,rise} from '../../../src/world/harbor/harbor.ts'
import {settlementView} from '../../../src/render/homes/settlement-view.ts'

test('three garden patches render the correct crop at every walking target',()=>{
 const home=new Scene()
 home.scale.set(span,rise,span)
 const draw=settlementView(home,[]),s=settlement(null)
 s.plots=s.plots.map((_,i)=>({crop:i%3,dug:true,watered:0}))
 draw(s,0,'',0,0,120000)
 for(const [i,[x,z]] of plotCenters.entries()){
  const bed=home.getObjectByName('plot-'+i)
  assert.ok(bed?.getObjectByName('crop-'+i%3+'-stage-3')?.visible)
  assert.ok(bed.getWorldPosition(new Vector3()).distanceTo(new Vector3(x,.177,z))<.001)
 }
 s.plots[11]={crop:-1,dug:false,watered:-1}
 draw(s,1,'',0,0,120000)
 draw(s,2,'',0,0,120000)
 for(const i of [2,5,8,11]){
  const bed=home.getObjectByName('plot-'+i)
  assert.equal(bed.getObjectByName('crop-2-stage-3').visible,i!==11)
 }
})
