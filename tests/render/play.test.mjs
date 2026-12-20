import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {playground} from '../../src/render/playground.ts'
import {playNames} from '../../src/world/play.ts'
test('each toy uses finite transforms, then clears without adding scene nodes',()=>{
 const root=new T.Group(),body=new T.Group()
 const pair=()=>[new T.Group(),new T.Group()]
 const play=playground(root,body,pair(),pair(),false)
 const props=root.children[0],count=props.children.length
 for(const game of Object.keys(playNames)){
  play(game,.51,.39,0)
  assert.ok(props.visible)
  root.updateMatrixWorld(true)
  root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
  if(game==='swing')assert.ok(Math.abs(body.position.z)>.5)
  play('',1,0,0)
  assert.equal(props.visible,false)
  assert.equal(props.children.length,count)
 }
 body.position.y=0
 play('',1,0,1)
 assert.ok(body.position.y>0&&props.visible)
})
