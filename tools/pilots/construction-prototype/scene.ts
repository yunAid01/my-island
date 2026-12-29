import * as T from 'three'
import {facility,cottage,scaffold} from '../../../src/render/construction-prototype/facilities.ts'
import {itemModel} from '../../../src/render/construction-prototype/kit.ts'
import {box,group} from '../../../src/render/toys.ts'
import type {ItemKind,ProjectKind} from '../../../src/world/construction/catalog.ts'
import type {Placement,Point} from '../../../src/world/construction/placement.ts'
export function staging(container:HTMLElement,choose:(p:Point)=>void){
 const scene=new T.Scene();scene.background=new T.Color(0xb9dbde)
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping
 container.appendChild(renderer.domElement)
 const camera=new T.PerspectiveCamera(37,1,.1,150),aim=new T.Vector3(0,0,0)
 let angle=.55,distance=27
 const cameraLook=()=>{camera.position.set(Math.sin(angle)*distance*.72,distance*.67,Math.cos(angle)*distance*.72);camera.lookAt(aim)}
 scene.add(new T.HemisphereLight(0xfff4df,0x839db0,2.25))
 const sun=new T.DirectionalLight(0xffe1ad,2.8);sun.position.set(-8,15,10);sun.castShadow=true
 sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-15;sun.shadow.camera.right=15;sun.shadow.camera.top=15;sun.shadow.camera.bottom=-15
 scene.add(sun)
 const ground=group(scene)
 box(ground,0x95c488,0,-.2,-.85,20,.4,18.3)
 box(ground,0x6cb1c3,0,-.51,10.8,20,.12,7.8)
 // Preserve the pedestrian corridor, in gold cobble.
 for(let i=0;i<18;i++)box(ground,i%2?0xe7d1a5:0xe0c69b,0,.025,i-9.5,1.7,.05,.94)
 const facilityLayer=group(scene),yardLayer=group(scene),houseLayer=group(scene)
 let active:T.Group|null=null,house:T.Group|null=null
 function updateProject(kind:ProjectKind,phase:string,progress:number){
  if(active)facilityLayer.remove(active)
  active=group(facilityLayer,-5.7,0,-1.7)
  if(phase==='building'&&progress<.7){scaffold(active);const p=facility(active,kind);p.scale.setScalar(.5+progress*.65)}
  else facility(active,kind)
 }
 function updateHouse(level:number,paint:number){
  if(house)houseLayer.remove(house)
  house=group(houseLayer,5.65,0,-5.3);cottage(house,level,paint)
 }
 function updateYard(items:readonly Placement[]){
  yardLayer.clear()
  for(const p of items){const g=itemModel(yardLayer,p.kind);g.position.set(p.x,p.y,p.z);g.rotation.y=-p.yaw}
 }
 const ray=new T.Raycaster(),floor=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3()
 renderer.domElement.addEventListener('pointerup',e=>{
  const r=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera)
  if(ray.ray.intersectPlane(floor,hit))choose({x:hit.x,z:hit.z})
 })
 const resize=()=>{const w=container.clientWidth,h=container.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;distance=w<h?38:32;camera.updateProjectionMatrix();cameraLook();draw()}
 const draw=()=>renderer.render(scene,camera)
 const observer=new ResizeObserver(resize);observer.observe(container);resize()
 return {updateProject,updateHouse,updateYard,draw,turn(){angle+=Math.PI/2;cameraLook();draw()}}
}
