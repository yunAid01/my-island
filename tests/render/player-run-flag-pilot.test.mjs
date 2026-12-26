import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {playerRunFlagPilot} from '../../src/render/residents/club/player-run-flag-pilot.ts'
test('temporary blue runner flag uses the real mitten socket transform and never hides equipped tools',()=>{
 const root=new T.Group(),arm=new T.Group(),socket=new T.Group()
 root.add(arm);arm.add(socket);socket.name='held-tool';socket.position.set(0,-.291,0);socket.visible=false
 assert.equal(playerRunFlagPilot(root,1,false),false);assert.equal(root.getObjectByName('dkrc-player-blue-flag'),undefined)
 assert.equal(playerRunFlagPilot(root,1,true),true)
 const flag=root.getObjectByName('dkrc-player-blue-flag'),check=()=>assert.ok(flag.getWorldPosition(new T.Vector3()).distanceTo(socket.getWorldPosition(new T.Vector3()))<1e-8)
 assert.equal(flag.parent,arm);check();root.position.set(2,3,4);root.rotation.y=.9;playerRunFlagPilot(root,2,true);check()
 assert.equal(flag.getObjectByName('dkrc-blue-cloth').material.color.getHex(),0x205acd)
 socket.visible=true;assert.equal(playerRunFlagPilot(root,3,true),false);assert.equal(socket.visible,true);assert.equal(flag.visible,false)
 socket.visible=false;playerRunFlagPilot(root,4,true);assert.equal(root.getObjectByName('dkrc-player-blue-flag'),flag)
 playerRunFlagPilot(root,5,false);assert.equal(flag.visible,false);assert.equal(socket.visible,false)
})
