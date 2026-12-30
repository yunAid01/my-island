import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,Vector3,Matrix4} from 'three'
import {span,rise} from '../../src/world/harbor/harbor.ts'
import {farmContact,farmDuration} from '../../src/world/farming/farm-motion.ts'
import {settlement,perform,regrowth} from '../../src/world/land/settlement.ts'
import {treeFall} from '../../src/render/homes/settlement-view.ts'

function orchard(){
 const home=new Scene(),trees=[new Group(),new Group()],state=settlement(null)
 home.scale.set(span,rise,span)
 trees.forEach((tree,i)=>{
  tree.position.set(2+i,0,-3)
  tree.scale.set(.38,.66,.38)
  home.add(tree)
 })
 const root=new Group();root.scale.set(1/span,1/rise,1/span);home.add(root)
 const render=treeFall(root,trees)
 const draw=(dt,kind='chop',now=1000)=>{
  render(state.cut,kind,1,dt,now)
  home.updateMatrixWorld(true)
 }
 const obj=name=>home.getObjectByName(name)
 state.axe=true
 return {draw,state,trees,logs:obj('orchard-timber'),leaves:obj('orchard-leaves'),stumps:obj('orchard-stumps')}
}

test('the struck apple tree flexes and tips away from the player, then regrows at its authored transform',()=>{
 const {draw,state,trees,logs,leaves,stumps}=orchard()
 const tree=trees[1],rest=tree.position.clone(),size=tree.scale.clone()
 const tip=()=>tree.localToWorld(new Vector3(0,2,0)).z-rest.z*span
 assert.ok(perform(state,{type:'chop',i:1},1000))
 const snapshot=structuredClone(state)
 draw(farmContact-.01)
 assert.ok(tree.visible&&Math.abs(tip())<1e-6)
 assert.ok(stumps?.isInstancedMesh&&!stumps.visible&&!logs.visible&&!leaves.visible)
 draw(farmContact+.067)
 assert.ok(tip()<-.19&&leaves.visible)
 const tilt=tip()
 draw(farmContact+.15)
 assert.ok(tip()>tilt)
 draw(1.32)
 assert.ok(tip()<-1.45&&tree.visible&&stumps.visible)
 assert.equal(trees[0].rotation.x,0)
 draw(farmDuration,'')
 assert.ok(!tree.visible&&stumps.visible&&stumps.count===1&&!logs.visible&&!leaves.visible)
 draw(0,'',1000+regrowth)
 assert.ok(tree.visible&&Math.abs(tip())<1e-6&&!stumps.visible)
 assert.deepEqual(tree.position,rest)
 assert.deepEqual(tree.scale,size)
 assert.deepEqual(state,snapshot)
})

test('three cut lengths arc to the bag and sampling the same frame yields the same pose',()=>{
 const {draw,state,logs,leaves,stumps}=orchard()
 draw(1.34)
 assert.ok(logs?.isInstancedMesh&&!logs.visible)
 assert.ok(perform(state,{type:'chop',i:1},1000))
 draw(1.35)
 assert.ok(logs.visible&&logs.count===3&&leaves.isInstancedMesh&&stumps.count===1)
 const matrix=new Matrix4()
 const get=i=>{logs.getMatrixAt(i,matrix);return new Vector3().setFromMatrixPosition(matrix)}
 const starts=[0,1,2].map(get)
 assert.ok(starts.every(v=>v.y>1))
 assert.ok(starts[2].x-starts[0].x>1.1)
 assert.ok(logs.geometry.getAttribute('color').count>100)
 draw(1.57)
 assert.ok(starts.every((v,i)=>get(i).z>v.z+.55))
 draw(1.35)
 assert.deepEqual([0,1,2].map(get),starts)
 draw(1.35,'water')
 assert.ok(!logs.visible&&!leaves.visible&&stumps.visible)
})
