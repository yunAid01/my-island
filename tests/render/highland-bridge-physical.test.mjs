import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene,Raycaster,Vector3} from 'three'
import {span,rise} from '../../src/world/harbor/harbor.ts'
import {archY,crossing} from '../../src/world/homestead/lighthouse.ts'
import {highlandLevel} from '../../src/world/homestead/highland.ts'
import {seaBridge} from '../../src/render/highland/bridge.ts'

test('masonry bed overlaps the paving thickness along the arched bridge',t=>{
 const ctx=new Proxy({}, {get:()=>()=>{},set:()=>true}),old=globalThis.document
 globalThis.document={createElement:()=>({width:1,height:1,getContext:()=>ctx})};t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document})
 const scene=new Scene(),home=new Group();home.scale.set(span,rise,span);scene.add(home)
 const bridge=seaBridge(home);scene.updateMatrixWorld(true)
 const stones=bridge.getObjectByName('bridge-stone')
 for(const i of [3,13,23,43,53,63]){
  const x=crossing.from+(i+.5)*(crossing.to-crossing.from)/66,y=highlandLevel+archY(x)
  // The unchanged pavers reach 0.24m below their walking surface.
  const bed=new Raycaster(new Vector3(x,y+1,crossing.z),new Vector3(0,-1,0)).intersectObject(stones,false)[0]?.point.y
  assert.ok(bed>y-.24&&bed<y-.12,'support overlaps paving without changing walking height')
 }
})
