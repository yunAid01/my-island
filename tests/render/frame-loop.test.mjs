import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {plazaFir,frameFir} from '../../src/render/plants/plaza-fir.ts'
import {islandChat} from '../../src/render/talk/chat.ts'
import {plazaTree} from '../../src/world/land/walk.ts'
import {yardCenter} from '../../src/world/homes/boksul-yard.ts'

test('plazaFir skips bulb GPU uploads while hidden behind the nursery view and refreshes once visible',()=>{
 const scene=new T.Scene()
 const fir=plazaFir(scene)
 const root=scene.getObjectByName('plaza-fir')
 const bulbs=scene.getObjectByName('fir-bulbs')
 assert.ok(root)
 assert.ok(bulbs instanceof T.InstancedMesh&&bulbs.instanceColor)

 const cam=new T.PerspectiveCamera(45,1.5,.1,100)
 // Place walker at the nursery and camera on the opposite side of plazaTree so firBlocksNursery is true.
 const walker=new T.Vector3(yardCenter.x,0,yardCenter.z)
 const dx=plazaTree.x-walker.x,dz=plazaTree.z-walker.z
 cam.position.set(plazaTree.x+dx,8,plazaTree.z+dz)
 cam.updateMatrixWorld()

 const beforeVersion=bulbs.instanceColor.version
 fir.frame(cam,walker,1.0,Date.UTC(2026,0,1,12,0,0))
 assert.equal(root.visible,false)
 assert.equal(bulbs.instanceColor.version,beforeVersion)

 // Move camera next to walker so fir is visible again; bulbs must update immediately on the same tick.
 cam.position.set(walker.x,6,walker.z+4)
 cam.updateMatrixWorld()
 fir.frame(cam,walker,1.0,Date.UTC(2026,0,1,12,0,0))
 assert.equal(root.visible,true)
 assert.equal(bulbs.instanceColor.version,beforeVersion+1)
})

test('islandChat avoids panel.getBoundingClientRect reflow when no speech balloons are active',()=>{
 let rectCalls=0
 const makeEl=(tag)=>{
  const attrs=new Map(),children=[]
  return {
   tag,
   hidden:false,
   open:false,
   textContent:'',
   className:'',
   title:'',
   value:'',
   style:{setProperty(){}},
   classList:{contains:()=>false},
   children,
   setAttribute(k,v){attrs.set(k,v)},
   append(...nodes){children.push(...nodes)},
   addEventListener(){},
   blur(){},
   focus(){},
   querySelector(){return makeEl('sub')},
   getBoundingClientRect(){rectCalls++;return {left:0,right:100,top:0,bottom:100}}
  }
 }
 const panel=makeEl('dialog')
 panel.open=true
 const toggle=makeEl('button')
 const game=makeEl('div')

 const prevDoc=globalThis.document
 const prevWin=globalThis.window
 const prevObs=globalThis.MutationObserver
 try{
  globalThis.MutationObserver=class{observe(){}}
  globalThis.window={addEventListener(){},visualViewport:null}
  globalThis.document={
   querySelector(sel){return sel==='#chatPanel'?panel:sel==='#chatToggle'?toggle:null},
   getElementById(id){return id==='game'?game:null},
   createElement(tag){return makeEl(tag)},
   body:{classList:{contains:()=>false}}
  }
  const chat=islandChat([{root:new T.Group()}],()=>0,null,()=>{})
  const cam=new T.PerspectiveCamera()
  for(let i=0;i<10;i++)chat.draw(cam)
  assert.equal(rectCalls,0)
 }finally{
  globalThis.document=prevDoc
  globalThis.window=prevWin
  globalThis.MutationObserver=prevObs
 }
})

test('allocation-free fir portrait camera matches previous position and orientation',()=>{
 const walker=new T.Vector3(8,1,19)
 for(const aspect of [.47,1.5,2.17])for(const amount of [0,.15,.6,1]){
  const actual=new T.PerspectiveCamera(45,aspect,.1,150)
  actual.position.set(9,13,21);actual.lookAt(0,1,0)
  const expected=actual.clone()
  const center=new T.Vector3(plazaTree.x,7.4,plazaTree.z)
  const reach=Math.max(32,18.4/aspect)
  const eye=new T.Vector3(0,.23,1).normalize().multiplyScalar(reach).add(center)
  expected.position.lerp(eye,amount)
  const direction=expected.getWorldDirection(new T.Vector3())
  const aim=direction.multiplyScalar(expected.position.distanceTo(walker)).add(expected.position)
  expected.lookAt(aim.lerp(center,amount))
  frameFir(actual,walker,amount)
  assert.ok(actual.position.distanceTo(expected.position)<1e-9)
  assert.ok(actual.quaternion.angleTo(expected.quaternion)<1e-6)
 }
})
