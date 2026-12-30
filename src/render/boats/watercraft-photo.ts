import * as T from 'three'
import {watercraftModel} from './watercraft-model.ts'
import {craftOrder,type Watercraft} from '../../world/boats/watercraft.js'
// Shop pictures are taken of the very boats you ride. One small camera, one
// boat per frame, then the darkroom is closed again.
const prints=new Map<Watercraft,string>()
const framing:Record<Watercraft,[distance:number,x:number,y:number,z:number]>={raft:[8.4,0,.75,-.1],banana:[14.6,0,.3,1],motorboat:[9.4,0,.4,0],yacht:[17.5,0,2.55,.1]}
let running=false
export const boatPhoto=(id:Watercraft)=>prints.get(id)
export function developBoatPhotos(ready:(id:Watercraft,url:string)=>void){
 if(running||prints.size===craftOrder.length)return
 running=true
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1.25,.1,60)
 let lab:T.WebGLRenderer
 try{lab=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})}catch{running=false;return}
 lab.setSize(300,240,false);lab.toneMapping=T.NoToneMapping
 scene.add(new T.HemisphereLight(0xfffbf2,0x7fa9b4,1.35));const sun=new T.DirectionalLight(0xfff0d2,1.75);sun.position.set(6,12,9);scene.add(sun)
 const queue=craftOrder.filter(id=>!prints.has(id))
 const step=()=>{
  const id=queue.shift()
  if(!id){lab.dispose();lab.forceContextLoss();running=false;return}
  const {root}=watercraftModel(id),[distance,x,y,z]=framing[id]
  scene.add(root)
  camera.position.set(x+distance*.76,y+distance*.36,z+distance*.6);camera.lookAt(x,y,z);lab.render(scene,camera)
  const url=lab.domElement.toDataURL('image/webp',.9);prints.set(id,url)
  scene.remove(root);root.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();(o.material as T.Material).dispose()}})
  ready(id,url);setTimeout(step,30)
 }
 setTimeout(step,60)
}
