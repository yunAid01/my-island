import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {walkCamera} from '../../src/render/hud/walk-camera.ts'
import {islandCamera} from '../../src/app/camera/island-camera.ts'
import {viewYaw,walkingAxes} from '../../src/world/land/view.ts'
import {wrapHeading} from '../../src/world/land/stride.ts'

function orbitRig(){
 const handlers={}
 const orbit=walkCamera({addEventListener:(name,fn)=>{handlers[name]=fn},setPointerCapture(){}},()=>true)
 const point=(event,x,y=10)=>handlers[event]({pointerId:1,isPrimary:true,button:0,clientX:x,clientY:y})
 const camera=new T.OrthographicCamera(-6,6,4,-4,.1,100),walkLens=new T.PerspectiveCamera(42,1.6,.1,100),target=new T.Vector3()
 const frame=islandCamera({scene:new T.Scene(),camera,walkLens,target,orbit,stage:{frame(){}},daycare:{greeting:()=>false},school:{frame(){}},fir:{frame(){}}})
 const p=new T.Object3D()
 function angle(zoom,yaw,striding){
  p.rotation.y=yaw
  const lens=frame({p,task:{},joy:{focus:0},t:0,dt:1/60,elapsed:1/60,worldTime:0,wallTime:0,zoom,id:'home',firPortrait:false,inYard:false,walking:false,striding,casting:false,fishingBusy:false,homeVisible:false})
  return Math.atan2(lens.position.x-target.x,lens.position.z-target.z)
 }
 return {orbit,point,angle}
}
const near=(actual,expected)=>assert.ok(Math.abs(wrapHeading(actual-expected))<1e-6,`${actual} differs from ${expected}`)

test('normal camera keeps its original bearing while walking or idle in all four directions',()=>{
 for(const [zoom,base] of [[0,0],[1,viewYaw]]){
  const {angle}=orbitRig()
  for(const direction of [Math.PI,-Math.PI/2,Math.PI/2,0,Math.PI-.02,-Math.PI+.02]){
   for(let frame=0;frame<60;frame++)near(angle(zoom,direction,frame<8),base)
  }
 }
})

test('manual camera drag persists across walking and idle, reset restores original composition',()=>{
 const {orbit,point,angle}=orbitRig()
 point('pointerdown',30);point('pointermove',130);point('pointerup',130)
 for(const zoom of [0,1])for(let i=0;i<90;i++)near(angle(zoom,Math.PI/2,i<45),(zoom?viewYaw:0)+.4)
 orbit.reset()
 near(angle(1,0,false),viewYaw)
 near(angle(0,0,false),0)
})

test('screen-direction keyboard axes preserve cardinal and diagonal movement',()=>{
 for(const [key,expected] of [['ArrowUp',{x:0,z:-1}],['ArrowDown',{x:0,z:1}],['ArrowLeft',{x:-1,z:0}],['ArrowRight',{x:1,z:0}]])
  assert.deepEqual(walkingAxes(new Set([key]),0,0),expected)
 assert.deepEqual(walkingAxes(new Set(['ArrowUp','ArrowRight']),0,0),{x:1,z:-1})
})
