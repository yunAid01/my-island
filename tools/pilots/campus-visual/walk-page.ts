import * as T from 'three'
import {campusVisit} from '../../../src/render/campus-pilot/visit.ts'
import {drawnReady} from '../../../src/render/avatar/arrive.ts'
await drawnReady
let leaves=0,resets=0
const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas')!,antialias:true})
renderer.setPixelRatio(1);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;renderer.setSize(innerWidth,innerHeight,false)
const room=campusVisit({role:()=>0,avatar:()=>undefined,hat:()=>undefined,wearing:()=>0,reset:()=>{resets++},leave:()=>{leaves++}})
let prev=performance.now()
function frame(t:number){
 requestAnimationFrame(frame);room.frame(renderer,Math.min(.1,(t-prev)/1000),t/1000);prev=t
 Object.assign(window,{campusVisitState:{open:room.open(),point:room.point(),leaves,resets,triangles:renderer.info.render.triangles,calls:renderer.info.render.calls}})
}
room.enter();requestAnimationFrame(frame)
