import * as T from 'three'
import {masterplanHeight,masterplanSurfaceY} from '../../../src/render/campus-pilot/masterplan-terrain.ts'
import {masterplanArt} from '../../../src/render/campus-pilot/masterplan-art.ts'
import {masterplanAvoid} from '../../../src/render/campus-pilot/masterplan-layout.ts'
import {campusScene} from '../../../src/render/campus-pilot/index.ts'
import {friend} from '../../../src/render/people/friends.ts'
import {drawnReady} from '../../../src/render/avatar/arrive.ts'
const angle=new URLSearchParams(location.search).get('view')??'overview'
const {scene,root}=campusScene({low:angle==='mobile'||angle==='masterplan',overview:angle==='masterplan'?{height:masterplanHeight,treeHeight:masterplanSurfaceY,avoid:masterplanAvoid,decorate:masterplanArt}:undefined})
await drawnReady
// Existing player models establish true scale; no avatars drive or fight.
const characters=[friend(scene,false),friend(scene,true)]
characters[0]!.root.position.set(7,.17,8);characters[1]!.root.position.set(10,.17,8)
characters.forEach(a=>{a.root.rotation.y=Math.PI;a.animate(0,0,false,false)})
const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas')!,antialias:true,preserveDrawingBuffer:true})
renderer.setPixelRatio(1);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02
renderer.setSize(innerWidth,innerHeight,false)
const camera=new T.PerspectiveCamera(42,innerWidth/innerHeight,.2,320)
function view(angle:string){
 if(angle==='masterplan'){camera.far=750;camera.position.set(-85,164,192);camera.lookAt(0,14,-39);camera.fov=40}
 else if(angle==='hero'){camera.position.set(15,5.8,34);camera.lookAt(15,7.8,-14);camera.fov=44}
 else if(angle==='bear'){camera.position.set(43,5.2,23);camera.lookAt(35,1.6,14)}
 else if(angle==='street'){camera.position.set(-3,8.5,36);camera.lookAt(15,6,-18)}
 else if(angle==='mobile'){camera.position.set(15,10.5,43);camera.lookAt(15,6,-15);camera.fov=55}
 else{camera.position.set(-51,75,94);camera.lookAt(0,5,-17)}
 camera.updateProjectionMatrix();renderer.render(scene,camera)
 const stats={calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,meshes:0}
 root.traverse(o=>{if(o instanceof T.Mesh)stats.meshes++})
 Object.assign(window,{campusStats:stats})
}
Object.assign(window,{campusView:view})
view(angle)
