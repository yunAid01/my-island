import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {restPose} from '../../src/render/people/rest-pose.ts'
import {playground} from '../../src/render/plaza/playground.ts'
import {playNames} from '../../src/world/fair/play.ts'
import {hammerPart} from '../../src/render/hammer-play/part.ts'
await hammerPart
test('each toy uses finite transforms, then clears without adding scene nodes',()=>{
 const root=new T.Group(),body=new T.Group()
 const pair=()=>[new T.Group(),new T.Group()]
 const arms=pair(),rest=restPose({body,head:new T.Group(),arms,limbs:[]})
 const play=playground(root,body,arms,pair(),false,rest)
 play('hammer',0,0,0)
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

test('toys meet the mitten during torso turns, steps and hit reactions',()=>{
 const root=new T.Group(),body=new T.Group(),arms=[new T.Group(),new T.Group()]
 const play=playground(root,body,arms,[],false)
 const props=root.children[0]
 root.add(body);body.add(...arms)
 arms[1].position.set(.377,.81,0)
 for(const game of ['hammer','bubbles'])for(const hit of [0,.4]){
  body.rotation.set(.13,.16,-.08)
  body.position.set(.04,.05,-.031)
  play(game,.31,.31,hit)
  const grip=arms[1].localToWorld(new T.Vector3(0,-.291,0))
  assert.ok(props.children.some(tool=>tool.visible&&tool.getWorldPosition(new T.Vector3()).distanceTo(grip)<1e-6))
 }
})


test('toy hammer has a distinct overhead wind-up and follow through, with a large tumble and orbiting stars',()=>{
 const root=new T.Group(),body=new T.Group(),arms=[new T.Group(),new T.Group()],legs=[new T.Group(),new T.Group()]
 root.add(body);body.add(...arms,...legs)
 const play=playground(root,body,arms,legs,false)
 play('hammer',1,.30,0)
 const mallet=root.getObjectByName('toy-hammer-mallet'),stars=root.getObjectByName('toy-hammer-dizzy-stars')
 const raised=arms[1].rotation.x
 play('hammer',1,.55,0);assert.ok(arms[1].rotation.x-raised>1.4);assert.ok(mallet.rotation.x>1.5)
 body.rotation.set(0,0,0);body.position.set(0,0,0)
 play('',1,.625,1)
 assert.ok(Math.abs(body.rotation.z)>1.2);assert.ok(stars.visible);assert.ok(stars.position.y>.75)
 assert.equal(mallet.visible,false)
 play('',2,0,0);assert.equal(stars.parent.visible,false)
})
