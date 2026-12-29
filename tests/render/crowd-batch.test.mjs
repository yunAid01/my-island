import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {crowdBatch} from '../../src/render/crowd-batch/index.ts'
import {family} from '../../src/render/crowd-batch/family.ts'
import {textured} from '../../src/render/material-grain.ts'
import {plush} from '../../src/render/idle-life.ts'

const paint=(color,more={})=>new T.MeshStandardMaterial({color,...more})
function stage(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(50,1,.1,100);camera.position.z=12
 const crowd=crowdBatch({compileAsync:async()=>{},getDrawingBufferSize:v=>v.set(800,800)},scene)
 const seen=()=>{
  const drawn=[];let pools=[]
  crowd(camera,undefined,()=>scene.traverseVisible(o=>{if(o.isBatchedMesh)pools.push(o);else if(o.isMesh&&o.layers.test(camera.layers))drawn.push(o)}))
  return {drawn,pools,parts:pools.reduce((n,p)=>n+p._instanceInfo.filter(i=>i.visible).length,0)}
 }
 return {scene,seen}
}
const tick=()=>new Promise(ok=>setTimeout(ok,5))
const add=(scene,m,x=0,g=new T.BoxGeometry())=>{const o=new T.Mesh(g,m);o.position.x=x;scene.add(o);return o}
test('parts of one surface share a draw whatever their colour or gloss, and are given back',async()=>{
 const {scene,seen}=stage(),all=[0,1,2,3,4].map(i=>add(scene,paint(0x111111*i,{roughness:.2*i}),i-2))
 const late=add(scene,paint(0xffffff,{transparent:true,opacity:.4}))
 assert.equal(seen().drawn.length,6,'drawn one by one until the program is ready')
 await tick()
 const after=seen()
 assert.deepEqual(after.drawn,[late]);assert.equal(after.pools.length,1);assert.equal(after.parts,5)
 assert.ok(all.every(o=>o.layers.mask===1))
 all[0].visible=false;all[1].position.x=900;assert.equal(seen().parts,3,'hidden or out of view')
 assert.equal(after.pools[0].material.color.getHex(),0xffffff)
})
test('a full pool grows, and every part is drawn one way or the other in each frame',async()=>{
 const {scene,seen}=stage(),m=paint(0xff0000)
 for(let i=0;i<4;i++)add(scene,m,i*.1)
 seen();await tick()
 for(let i=0;i<90;i++)add(scene,m,i*.01,new T.SphereGeometry(1,8+i%5,8))
 for(let i=0;i<4;i++){const s=seen();assert.ok(s.parts+s.drawn.length>=94)}
 assert.equal(seen().parts,94)
})
test('a mirrored part turns its triangles and a rewritten shape goes back to the ordinary pass',async()=>{
 const {scene,seen}=stage(),m=paint(0xff0000),g=new T.BoxGeometry(),all=[0,1,2,3].map(i=>add(scene,m,i*.1,g))
 all[0].scale.x=-1;seen();await tick()
 const [pool]=seen().pools,index=pool.geometry.index,[a,b]=[0,1].map(i=>pool.getGeometryRangeAt(i))
 const corner=(r,i)=>index.getX(r.start+i)-r.vertexStart
 assert.deepEqual([0,1,2].map(i=>corner(a,i)),[1,0,2].map(i=>corner(b,i)))
 g.attributes.position.needsUpdate=true
 assert.equal(seen().drawn.length,4)
})
// The pet dragon once turned into a giant fin: as many parts as before, in another order.
test('a place in the pool that changes hands is drawn in its new shape',async()=>{
 const {scene,seen}=stage(),m=paint(0xff0000),shapes=[new T.BoxGeometry(),new T.SphereGeometry(1,8,6),new T.ConeGeometry(1,1,5),new T.TorusGeometry()]
 const all=shapes.map((g,i)=>add(scene,m,i*.1,g))
 const drawn=()=>{
  const [pool]=seen().pools;pool.onBeforeRender(undefined,scene,new T.PerspectiveCamera(),pool.geometry,pool.material)
  return Array.from(pool._multiDrawCounts.slice(0,pool._multiDrawCount))
 }
 const corners=()=>scene.children.filter(o=>all.includes(o)).map(o=>o.geometry.index.count)
 seen();await tick();assert.deepEqual(drawn(),corners())
 scene.add(all[0]);assert.deepEqual(drawn(),corners())
})
test('only finishes that read nothing of their own material may be shared',()=>{
 const wool=()=>plush(textured(paint(1),'cloth'),'cloth')
 assert.equal(family(wool()),family(wool()));assert.notEqual(family(wool()),family(paint(1)))
 const own=paint(1);own.onBeforeCompile=()=>{}
 assert.equal(family(own),undefined);assert.equal(family(plush(own,'cloth')),undefined)
 assert.equal(family(paint(1,{normalMap:new T.Texture()})),undefined)
 assert.notEqual(family(paint(1,{emissive:0xff0000})),family(paint(1)))
})
