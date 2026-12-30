import * as T from 'three'
import {crossing} from '../../../src/render/land/crossing.ts'
import {passage} from '../../../src/world/park/passage.ts'
import {ride} from '../../../src/render/vehicles/ride.ts'
import {routeFish} from '../../../src/render/atlas/route-fish.ts'

const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setPixelRatio(1);renderer.setSize(innerWidth,innerHeight)
document.body.style.margin='0';document.body.append(renderer.domElement)
const scene=new T.Scene()
scene.background=new T.Color(0xddebe8)
scene.add(new T.HemisphereLight(0xe5fcff,0x80988a,2))
const sun=new T.DirectionalLight(0xfff0d8,2.4);sun.position.set(3,8,6);scene.add(sun)
const view=document.body.dataset.view
if(view?.startsWith('fish')){
 const pairs=[new T.Mesh(routeFish(false),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.45})),new T.Mesh(routeFish(true),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.45}))]
 const directions=[[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]]
 renderer.setScissorTest(true)
 for(let i=0;i<6;i++){
  const col=i%3,row=Math.floor(i/3)
  const w=Math.floor(innerWidth/3),h=Math.floor(innerHeight/2)
  renderer.setViewport(col*w,(1-row)*h,w,h)
  renderer.setScissor(col*w,(1-row)*h,w,h)
  scene.add(pairs[view==='fish-deep'?1:0]!)
  const camera=new T.OrthographicCamera(-1.2,1.2,.9,-.9,.1,20)
  camera.position.set(...directions[i] as [number,number,number]).multiplyScalar(5)
  if(i>=4)camera.up.set(0,0,i===4?-1:1)
  camera.lookAt(0,0,0);renderer.render(scene,camera);scene.remove(pairs[view==='fish-deep'?1:0]!)
 }
}else{
 const stage=crossing(scene,'amazon'),mount=ride(scene,'amazon'),t=Number(document.body.dataset.t||10)
 const camera=stage.draw(passage(t),t,mount.root,document.body.dataset.back==='yes')
 mount.flap(t);renderer.render(scene,camera)
}
document.body.dataset.ready='true'