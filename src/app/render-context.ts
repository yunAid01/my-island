import {walkerWindow} from '../render/people/walker-window.ts'
import * as T from 'three'
import {sceneryPass} from '../render/draw/scenery-pass.ts'
import {daylight} from '../render/sky/daylight.ts'
import {shadowBeat} from '../render/draw/shadow-beat.ts'
import {crowdBatch} from '../render/crowd-batch/index.ts'
import {drawSavings} from '../render/draw/draw-savings.ts'

// Renderer, primary camera, lighting and shadow-aware scenery are composed here only.
// The caller still owns frame timing, input, gameplay and quality transitions.
export function createRenderContext(canvas:HTMLElement,pixelRatio:number,width:number){
 const renderer=new T.WebGLRenderer({antialias:true,canvas})
 renderer.setPixelRatio(Math.min(pixelRatio,1.7))
 const gl=renderer.getContext()
 const ext=gl.getExtension('WEBGL_debug_renderer_info')
 const software=ext&&/SwiftShader|llvmpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
 renderer.shadowMap.enabled=!software
 if(software)renderer.setPixelRatio(.52)
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-8,8,5,-5,.1,90)
 scene.background=new T.Color(0x96e3ec)
 const packScenery=sceneryPass(scene,software?undefined:seen=>{
  aim(seen)
  // A frame that keeps the last shadow map must also keep its matrix.
  if(!renderer.shadowMap.enabled||!light.sun.shadow.needsUpdate)return
  // Preserve all off-screen instances that can still cast a visible shadow.
  light.sun.updateWorldMatrix(true,false)
  light.sun.target.updateWorldMatrix(true,false)
  light.sun.shadow.updateMatrices(light.sun)
  return light.sun.shadow.getFrustum()
 })
 const beat=shadowBeat(),sight=walkerWindow(),crowd=crowdBatch(renderer,scene)
 const render=renderer.render;let resting=false
 // Rooms and rides draw with this renderer too, so all of them stop at once.
 function still(on:boolean){resting=on;renderer.render=on?()=>{}:render}
 function drawWorld(view:T.Camera){
  if(resting)return
  if(beat(performance.now(),light.sun.target.position))light.sun.shadow.needsUpdate=true
  sight.begin(view)
  try{packScenery(view,()=>crowd(view,renderer.shadowMap.enabled?light.sun.shadow.getFrustum():undefined,()=>renderer.render(scene,view)))}finally{sight.end()}
 }
 const light=daylight(scene,width<700?1024:2048)
 light.sun.shadow.autoUpdate=false
 const aim=drawSavings(renderer,light.sun.shadow,light.sun,sight.paint)
 return {renderer,software,scene,camera,light,drawWorld,still}
}
