import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {buildView} from '../../src/render/build/view.ts'
import {buildSite} from '../../src/world/build/site.ts'

test('a finger lands on the lawn or the wall it points at, at every size and turn',()=>{
 const before=[globalThis.innerWidth,globalThis.innerHeight],h={x:-149,z:-101}
 try{for(const [w,d] of [[320,568],[390,844],[844,390],[1280,720]])for(const turns of [0,1,3]){
  Object.assign(globalThis,{innerWidth:w,innerHeight:d})
  const view=buildView(()=>0,h),site=buildSite(()=>0,[{code:7,tint:0,x:h.x,z:h.z+9,turn:30}])
  view.area(60,d-150);view.fit(w);for(let i=0;i<turns;i++)view.turn();view.frame()
  const press=(x,y,z)=>{const p=new T.Vector3(x,y,z).project(view.camera);return [(p.x+1)*w/2,(1-p.y)*d/2]}
  const lawn=view.pick(...press(h.x+5,0,h.z+9),site)
  assert.ok(Math.hypot(lawn.x-h.x-5,lawn.z-h.z-9)<.01&&!lawn.on)
  const top=site.standing[0].y+site.standing[0].kind.top.to,at=press(h.x,top,h.z+9),hit=view.pick(...at,site)
  assert.equal(hit.on,site.standing[0])
  const rest=view.rest(hit,...at)
  assert.ok(Math.hypot(rest.x-h.x,rest.z-h.z-9)<.05&&Math.abs(rest.y-top)<1e-6)
 }}finally{Object.assign(globalThis,{innerWidth:before[0],innerHeight:before[1]})}
})
