import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {squareScoop,squareScoopGrips} from '../../src/render/gear-dungeon/square-scoop.ts'
import {scoopAvatar} from '../../src/render/gear-dungeon/scoop-pose.ts'
test('square open frame folds through hinge rotation and two side anchors stay attached in both poses',()=>{
 const c={island:'deep',kind:'scoop-net',tier:10},root=new T.Scene()
 const wide=squareScoop(root,c,'spread'),fold=squareScoop(root,c,'folded')
 const a=new T.Box3().setFromObject(wide),b=new T.Box3().setFromObject(fold)
 assert.ok(a.max.x-a.min.x>1.9);assert.ok(b.max.x-b.min.x<(a.max.x-a.min.x)*.8)
 assert.ok(a.min.y>-.02&&b.min.y>-.02)
 const x=squareScoopGrips(c,'spread'),y=squareScoopGrips(c,'folded')
 assert.ok(x[0][0]<0&&x[1][0]>0&&x[0][2]===0);assert.ok(y[1][0]<x[1][0]&&y[0][2]<0)
 for(const pose of ['hold','raise']){
  const v=scoopAvatar(root,c,pose);v.group.updateWorldMatrix(true,true)
  const grip=squareScoopGrips(c,pose==='hold'?'folded':'spread')
  for(let i=0;i<2;i++)assert.ok(v.group.worldToLocal(v.net.localToWorld(new T.Vector3(...grip[i]))).distanceTo(v.hands[i])<.0001)
  root.remove(v.group)
 }
})
