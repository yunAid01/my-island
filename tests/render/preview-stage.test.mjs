import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {previewStage,resetPreviewRenderer} from '../../src/render/draw/preview-stage.ts'

function fakeHost(){
 const children=[]
 return {
  children,
  append(node){
   if(node.parentElement)node.parentElement.removeChild(node)
   children.push(node)
   node.parentElement=this
  },
  prepend(node){
   if(node.parentElement)node.parentElement.removeChild(node)
   children.unshift(node)
   node.parentElement=this
  },
  removeChild(node){
   const i=children.indexOf(node)
   if(i>=0)children.splice(i,1)
   if(node.parentElement===this)node.parentElement=null
  }
 }
}
function fakeCanvas(){
 const attrs=new Map()
 const c={
  width:0,height:0,clientWidth:200,parentElement:null,captured:[],pixel:null,
  onpointerdown:null,onpointermove:null,onlostpointercapture:null,
  setAttribute(k,v){attrs.set(k,v)},
  getAttribute(k){return attrs.get(k)},
  setPointerCapture(id){this.captured.push(id)},
  getContext(kind){
   assert.equal(kind,'2d')
   return {clearRect:()=>{c.pixel=null},drawImage:source=>{c.pixel=source.pixel}}
  }
 }
 return c
}
function fakeFactory(){
 let created=0
 const sizes=[],renders=[]
 const factory=()=>{
  created++
  const domElement=fakeCanvas()
  return {
   domElement,
   setSize(w,h,updateStyle){domElement.width=w;domElement.height=h;sizes.push([w,h,updateStyle])},
   render(scene,camera){domElement.pixel=scene.uuid;renders.push([scene,camera,domElement.width,domElement.height])}
  }
 }
 return {factory,counts:()=>created,sizes,renders}
}
test('previewStage uses one lazy WebGL renderer but independent visible dialog canvases',()=>{
 resetPreviewRenderer()
 const {factory,counts,sizes,renders}=fakeFactory()
 let angleA=0
 const stageA=previewStage(480,480,{get:()=>angleA,set:v=>{angleA=v}},factory,fakeCanvas)
 const stageB=previewStage(400,226,undefined,factory,fakeCanvas)
 assert.equal(counts(),1)
 assert.notEqual(stageA.canvas,stageB.canvas)
 assert.equal(stageA.canvas.getAttribute('aria-hidden'),'true')
 const hostA=fakeHost(),hostB=fakeHost(),marker={}
 hostA.append(marker)
 stageA.mount(hostA,'prepend')
 assert.equal(hostA.children[0],stageA.canvas)
 assert.equal(stageA.canvas.width,480)
 stageA.canvas.onpointerdown({pointerId:1,clientX:50})
 stageA.canvas.onpointerdown({pointerId:2,clientX:90})
 stageA.canvas.onpointermove({pointerId:2,clientX:150})
 assert.equal(angleA,0)
 stageA.canvas.onpointermove({pointerId:1,clientX:150})
 assert.ok(Math.abs(angleA-Math.PI)<1e-6)
 stageA.canvas.onlostpointercapture()
 stageA.canvas.onpointermove({pointerId:1,clientX:200})
 assert.ok(Math.abs(angleA-Math.PI)<1e-6)
 stageB.mount(hostB,'append')
 assert.equal(hostA.children.length,2)
 assert.equal(hostB.children[0],stageB.canvas)
 assert.equal(stageB.canvas.onpointerdown,null)
 const a=new T.Scene(),b=new T.Scene(),cam=new T.OrthographicCamera()
 stageA.render(a,cam)
 assert.deepEqual(sizes.at(-1),[480,480,false])
 stageB.render(b,cam)
 assert.deepEqual(sizes.at(-1),[400,226,false])
 assert.equal(stageA.canvas.pixel,a.uuid)
 assert.equal(stageB.canvas.pixel,b.uuid)
 stageA.render(a,cam)
 assert.deepEqual(renders.at(-1),[a,cam,480,480])
 assert.equal(stageB.canvas.pixel,b.uuid,'background rendering cannot overwrite another dialog')
 const icon=stageB.snapshot(104)
 assert.equal(icon.width,104)
 assert.equal(icon.pixel,b.uuid)
 resetPreviewRenderer()
})
