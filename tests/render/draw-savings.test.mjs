import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {drawSavings,shadowInView,tileGeometry} from '../../src/render/draw/draw-savings.ts'
import {batch,box} from '../../src/render/pets/toys.ts'

const corners=g=>Array.from({length:g.index.count/3},(_,i)=>[0,1,2].map(k=>g.index.getX(i*3+k)).join()).sort()
function bench(){
 const calls=[],renderer={info:{render:{frame:0}},renderBufferDirect:(_c,_s,geometry,material,object)=>calls.push({material,object,start:geometry.drawRange.start,count:geometry.drawRange.count})}
 const sun=new T.DirectionalLight();sun.position.set(0,50,0);sun.updateMatrixWorld();sun.shadow.updateMatrices(sun)
 return {calls,renderer,sun,aim:drawSavings(renderer,sun.shadow,sun)}
}
test('tiling only reorders whole triangles, and a full view still draws every one of them',()=>{
 const land=new T.Mesh(new T.PlaneGeometry(40,40,40,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial()),before=corners(land.geometry)
 tileGeometry(land.geometry,10,0,20)
 assert.deepEqual(corners(land.geometry),before)
 const {calls,renderer}=bench(),camera=new T.OrthographicCamera(-30,30,30,-30,.1,100)
 camera.position.y=50;camera.lookAt(0,0,0);camera.updateMatrixWorld()
 renderer.renderBufferDirect(camera,null,land.geometry,land.material,land,null)
 assert.equal(calls.reduce((n,c)=>n+c.count,0),land.geometry.index.count)
 calls.length=0;camera.left=camera.bottom=-3;camera.right=camera.top=3;camera.updateProjectionMatrix()
 renderer.renderBufferDirect(camera,null,land.geometry,land.material,land,null)
 assert.ok(calls.length>0&&calls.reduce((n,c)=>n+c.count,0)<land.geometry.index.count/4)
 assert.equal(land.geometry.drawRange.count,Infinity)
})
test('a caster off screen is kept while its shadow can reach the view and dropped once it cannot',()=>{
 const camera=new T.OrthographicCamera(-5,5,5,-5,.1,60);camera.position.set(0,30,0);camera.lookAt(0,0,0);camera.updateMatrixWorld()
 const view=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 const slanted=new T.Vector3(1,1,0).normalize(),tree=x=>new T.Sphere(new T.Vector3(x,8,0),1)
 assert.ok(shadowInView(view,tree(14),slanted),'the shadow falls back onto the lawn in view')
 assert.ok(!shadowInView(view,tree(-14),slanted),'this one falls further away')
 assert.ok(shadowInView(view,tree(0),slanted))
})
test('single and instanced meshes sharing one material keep separate programs and live colours',()=>{
 const {calls,renderer}=bench(),paint=new T.MeshStandardMaterial(),g=new T.BoxGeometry(),camera=new T.Camera()
 const one=new T.Mesh(g,paint),many=new T.InstancedMesh(g,paint,2)
 for(const o of [one,many,one,many])renderer.renderBufferDirect(camera,null,g,paint,o,null)
 assert.equal(calls[0].material,paint);assert.notEqual(calls[1].material,paint);assert.equal(calls[1].material,calls[3].material)
 paint.color.setHex(0x123456);paint.opacity=.4;paint.needsUpdate=true
 assert.equal(calls[1].material.color.getHex(),0x123456);assert.equal(calls[1].material.opacity,.4);assert.equal(calls[1].material.version,paint.version)
})
test('a still building becomes one painted mesh with the same size and colours',()=>{
 const root=new T.Group();root.scale.set(2,3,2);box(root,0xff0000,0,1,0,2,2,2);box(root,0x0000ff,3,1,0,1,1,1)
 const before=new T.Box3().setFromObject(root,true);batch(root,true)
 assert.equal(root.children.length,1)
 const after=new T.Box3().setFromObject(root,true),{color}=root.children[0].geometry.attributes
 assert.ok(before.min.distanceTo(after.min)<1e-5&&before.max.distanceTo(after.max)<1e-5)
 assert.equal(color.getX(0),1);assert.equal(color.getZ(color.count-1),1)
})
test('every drawn frame gets a number the last shadow pass has not used, so packed instances upload',()=>{
 const {renderer,aim}=bench(),used=new Set(),{render}=renderer.info
 for(let i=0;i<4;i++){
  aim(new T.Frustum())
  assert.ok(!used.has(render.frame),'the instance upload would be skipped')
  used.add(render.frame);render.frame++
  if(i%2===0)used.add(render.frame)
 }
})
