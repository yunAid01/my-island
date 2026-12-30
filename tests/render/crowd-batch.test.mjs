import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {crowdBatch} from '../../src/render/crowd-batch/index.ts'
import {family} from '../../src/render/crowd-batch/family.ts'
import {textured} from '../../src/render/parts/material-grain.ts'
import {plush} from '../../src/render/people/idle-life.ts'

const paint=(color,more={})=>new T.MeshStandardMaterial({color,...more})
function stage(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(50,1,.1,100);camera.position.z=12
 const crowd=crowdBatch({compileAsync:async()=>{},getDrawingBufferSize:v=>v.set(800,800)},scene)
 const seen=()=>{
  const drawn=[];let pools=[]
  crowd(camera,undefined,()=>scene.traverseVisible(o=>{if(o.isBatchedMesh)pools.push(o);else if(o.isMesh&&o.layers.test(camera.layers))drawn.push(o)}))
  return {drawn,pools,parts:pools.reduce((n,p)=>n+p._instanceInfo.filter(i=>i.visible).length,0)}
 }
 // A surface has to stay as it is for a moment before it gets a pool.
 const warm=async()=>{for(let i=0;i<21;i++)seen();await tick()}
 return {scene,seen,warm}
}
const tick=()=>new Promise(ok=>setTimeout(ok,5))
const add=(scene,m,x=0,g=new T.BoxGeometry())=>{const o=new T.Mesh(g,m);o.position.x=x;scene.add(o);return o}
test('parts of one surface share a draw whatever their colour or gloss, and are given back',async()=>{
 const {scene,seen,warm}=stage(),all=[0,1,2,3,4].map(i=>add(scene,paint(0x111111*i,{roughness:.2*i}),i-2))
 const late=add(scene,paint(0xffffff,{transparent:true,opacity:.4}))
 assert.equal(seen().drawn.length,6,'drawn one by one until the program is ready')
 await warm()
 const after=seen()
 assert.deepEqual(after.drawn,[late]);assert.equal(after.pools.length,1);assert.equal(after.parts,5)
 assert.ok(all.every(o=>o.layers.mask===1))
 all[0].visible=false;all[1].position.x=900;assert.equal(seen().parts,3,'hidden or out of view')
 assert.equal(after.pools[0].material.color.getHex(),0xffffff)
})
test('a full pool grows, and every part is drawn one way or the other in each frame',async()=>{
 const {scene,seen,warm}=stage(),m=paint(0xff0000)
 for(let i=0;i<4;i++)add(scene,m,i*.1)
 await warm()
 for(let i=0;i<90;i++)add(scene,m,i*.01,new T.SphereGeometry(1,8+i%5,8))
 for(let i=0;i<4;i++){const s=seen();assert.ok(s.parts+s.drawn.length>=94)}
 assert.equal(seen().parts,94)
})
test('a mirrored part turns its triangles and a rewritten shape goes back to the ordinary pass',async()=>{
 const {scene,seen,warm}=stage(),m=paint(0xff0000),g=new T.BoxGeometry(),all=[0,1,2,3].map(i=>add(scene,m,i*.1,g))
 all[0].scale.x=-1;await warm()
 const [pool]=seen().pools,index=pool.geometry.index,[a,b]=[0,1].map(i=>pool.getGeometryRangeAt(i))
 const corner=(r,i)=>index.getX(r.start+i)-r.vertexStart
 assert.deepEqual([0,1,2].map(i=>corner(a,i)),[1,0,2].map(i=>corner(b,i)))
 g.attributes.position.needsUpdate=true
 assert.equal(seen().drawn.length,4)
})
// The pet dragon once turned into a giant fin: as many parts as before, in another order.
test('a place in the pool that changes hands is drawn in its new shape',async()=>{
 const {scene,seen,warm}=stage(),m=paint(0xff0000),shapes=[new T.BoxGeometry(),new T.SphereGeometry(1,8,6),new T.ConeGeometry(1,1,5),new T.TorusGeometry()]
 const all=shapes.map((g,i)=>add(scene,m,i*.1,g))
 const drawn=()=>{
  const [pool]=seen().pools;pool.onBeforeRender(undefined,scene,new T.PerspectiveCamera(),pool.geometry,pool.material)
  return Array.from(pool._multiDrawCounts.slice(0,pool._multiDrawCount))
 }
 const corners=()=>scene.children.filter(o=>all.includes(o)).map(o=>o.geometry.index.count)
 await warm();assert.deepEqual(drawn(),corners())
 scene.add(all[0]);assert.deepEqual(drawn(),corners())
})
const colours=(pool,i)=>{const r=pool.getGeometryRangeAt(pool.getGeometryIdAt(i));return Array.from(pool.geometry.attributes.color.array.slice(r.vertexStart*3,r.vertexStart*3+3))}
const dyed=()=>{const g=new T.BoxGeometry();return g.setAttribute('color',new T.BufferAttribute(new Float32Array(72).fill(.25),3))}
// Bare arms under a summer dress wore the stripes of the sleeve.
test('painted corners show only where the material asks for them, also when that changes',async()=>{
 const {scene,seen,warm}=stage(),g=dyed(),knit=paint(1,{vertexColors:true}),skin=paint(1);let all=[knit,skin,knit,skin].map((m,i)=>add(scene,m,i*.1,g))
 await warm();const at=()=>{const [pool]=seen().pools;return all.map((_,i)=>colours(pool,i)[0])}
 assert.deepEqual(at(),[.25,1,.25,1])
 all[0].material=skin;assert.deepEqual(at(),[1,1,.25,1])
})
test('a shape rewritten while nobody looked is not drawn from the old copy',async()=>{
 const {scene,seen,warm}=stage(),m=paint(1),g=new T.BoxGeometry(),all=[0,1,2,3,4].map(i=>add(scene,m,i*.1,i?undefined:g))
 await warm();all[0].removeFromParent();seen()
 g.scale(9,9,9);add(scene,m,0,g)
 const [pool]=seen().pools,r=pool.getGeometryRangeAt(pool.getGeometryIdAt(4));assert.equal(Math.abs(pool.geometry.attributes.position.array[r.vertexStart*3]),4.5)
 const other=new T.BoxGeometry(2,2,2).attributes.position;all[1].geometry.setAttribute('position',other)
 assert.ok(seen().drawn.includes(all[1]),'a whole new list of corners')
})
test('a part that gets something of its own later leaves the pool at once',async()=>{
 const {scene,seen,warm}=stage(),m=paint(1),all=[0,1,2,3,4,5,6].map(i=>add(scene,m,i*.1)),many=new T.InstancedMesh(new T.BoxGeometry(),m,2)
 for(const i of [0,1])many.setMatrixAt(i,new T.Matrix4());scene.add(many);await warm();assert.equal(seen().parts,9)
 all[0].renderOrder=2;all[1].onBeforeRender=()=>{};all[2].geometry.setDrawRange(0,6);all[3].material=[m];many.setColorAt(0,new T.Color(1,0,0))
 const {drawn,parts}=seen();assert.equal(parts,3);assert.equal(drawn.length,5)
})
test('a flickering glow makes no pool in every frame, and no pool stays in the scene between frames',async()=>{
 const {scene,seen,warm}=stage(),m=paint(1,{emissive:0xff0000});for(let i=0;i<5;i++)add(scene,m,i*.1)
 for(let i=0;i<60;i++){m.emissiveIntensity=i/60;seen()}
 assert.equal(scene.children.filter(o=>o.isBatchedMesh).length,0)
 await warm();assert.equal(seen().pools.length,1);assert.ok(scene.children.every(o=>!o.isBatchedMesh||!o.visible))
})
test('a street full of new shapes comes in over a few frames, and nothing is missing meanwhile',async()=>{
 const {scene,seen,warm}=stage(),m=paint(1);for(let i=0;i<4;i++)add(scene,m,i*.1)
 await warm();for(let i=0;i<60;i++)add(scene,m,i*.05,new T.SphereGeometry(1,40,40))
 let frames=0;for(;frames<30;frames++){const s=seen();assert.equal(s.parts+s.drawn.length,64);if(!s.drawn.length)break}
 assert.ok(frames>2&&frames<20,'frames: '+frames)
})
test('people built by another copy of three are drawn together too',()=>{
 // On the far islands classes differ, so only the marks of three may be asked.
 const skin=textured(paint(1),'cloth'),guest=Object.assign(Object.create({customProgramCacheKey:skin.customProgramCacheKey}),{...skin,type:'MeshStandardMaterial',isMeshStandardMaterial:true,emissive:skin.emissive,onBeforeCompile:skin.onBeforeCompile})
 assert.ok(!(guest instanceof T.MeshStandardMaterial));assert.equal(family(guest),family(skin));assert.ok(family(skin))
})
test('only finishes that read nothing of their own material may be shared',()=>{
 const wool=()=>plush(textured(paint(1),'cloth'),'cloth')
 assert.equal(family(wool()),family(wool()));assert.notEqual(family(wool()),family(paint(1)))
 const own=paint(1);own.onBeforeCompile=()=>{}
 assert.equal(family(own),undefined);assert.equal(family(plush(own,'cloth')),undefined)
 assert.equal(family(paint(1,{normalMap:new T.Texture()})),undefined)
 assert.notEqual(family(paint(1,{emissive:0xff0000})),family(paint(1)))
})
