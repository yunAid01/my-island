import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Scene} from 'three'
import {joinedField,plotSize} from '../../../src/render/farming/joined-field.ts'
import {homestead} from '../../../src/render/homes/homestead.ts'
import {meadowView} from '../../../src/render/farming/meadow.ts'
import {plotCenters} from '../../../src/world/farming/fields.ts'
import {bedSites} from '../../../src/world/farming/meadow.ts'
import {span,rise} from '../../../src/world/harbor/harbor.ts'

const grid={pitchX:3,pitchZ:2.8,width:plotSize,depth:plotSize}
const count=root=>root.children.reduce((n,m)=>n+m.count,0)
test('neighbouring plots share one bed with an edge only around the outside',()=>{
 const alone=new Group(),pair=new Group(),far=new Group()
 joinedField(alone,[{x:0,z:0,y:0}],grid)
 joinedField(pair,[{x:0,z:0,y:0},{x:3,z:0,y:0}],grid)
 joinedField(far,[{x:0,z:0,y:0},{x:9,z:0,y:0}],grid)
 assert.equal(count(far),2*count(alone))
 const size=new Box3().setFromObject(pair)
 assert.ok(Math.abs(size.max.x-size.min.x-(3+plotSize))<.03)
 assert.ok(size.min.y>=-1e-6&&size.max.y<.3)
 const before=count(pair)
 joinedField(pair,[{x:0,z:0,y:0},{x:3,z:0,y:0}],grid)
 assert.equal(count(pair),before,'redrawing replaces the old surface')
})
test('the first twelve beds are strips of soil inside the farm',()=>{
 const home=new Scene();home.scale.set(span,rise,span)
 homestead(home);home.updateMatrixWorld(true)
 const box=new Box3().setFromObject(home.getObjectByName('village-field-soil'))
 assert.ok(Math.abs(box.min.x-(Math.min(...plotCenters.map(p=>p[0]))-1.15))<.05)
 assert.ok(Math.abs(box.max.x-(Math.max(...plotCenters.map(p=>p[0]))+1.15))<.05)
})
test('meadow rows join sideways, keep their walking lanes and follow the saved plots',()=>{
 const home=new Scene();home.scale.set(span,rise,span)
 const draw=meadowView(home),beds=bedSites.map(()=>null),soil=home.getObjectByName('meadow-soil')
 beds[0]={crop:-1,watered:-1,dug:true};draw({beds,rails:[]},0,0)
 const one=count(soil)
 beds[1]={...beds[0]};draw({beds,rails:[]},0,0)
 assert.equal(count(soil)>one,true)
 home.updateMatrixWorld(true)
 beds[1]=null;beds[0]=null;draw({beds,rails:[]},0,0)
 assert.equal(count(soil),0)
})
