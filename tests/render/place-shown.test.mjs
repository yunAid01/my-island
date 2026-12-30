import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {placeShown} from '../../src/render/crowd-batch/place-shown.ts'

test('what is on show stands where three.js would put it, also after being hidden while its parent moved',()=>{
 const scene=new T.Scene(),cart=new T.Group(),lid=new T.Group(),nail=new T.Mesh(),still=new T.Mesh(),lens=new T.PerspectiveCamera()
 scene.add(cart);cart.add(lid,lens);lid.add(nail,still);nail.position.y=1
 still.position.x=3;still.updateMatrix();still.matrixAutoUpdate=false
 const same=()=>{
  placeShown(scene)
  const got=[];scene.traverseVisible(o=>got.push(o.matrixWorld.clone()))
  scene.updateMatrixWorld(true);let i=0
  scene.traverseVisible(o=>assert.deepEqual(got[i++].elements,o.matrixWorld.elements))
 }
 same();cart.position.x=5;same()
 lid.visible=false;cart.position.x=9;cart.rotation.y=1;placeShown(scene);cart.position.x=11;placeShown(scene)
 lid.visible=true;placeShown(scene)
 assert.equal(nail.matrixWorld.elements[12],11)
 const where=still.matrixWorld.clone();scene.updateMatrixWorld(true);assert.deepEqual(where.elements,still.matrixWorld.elements)
 assert.deepEqual(lens.matrixWorldInverse.elements,lens.matrixWorld.clone().invert().elements)
})
