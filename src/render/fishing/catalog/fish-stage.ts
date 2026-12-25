import * as T from 'three'
import type {CatchRow} from '../../../world/bag.ts'
import {livery} from './fish-livery.ts'
import {trophy} from '../../trophy.ts'

export function sideView(f:CatchRow['f']):[number,number]{
 const {kind,variation}=livery(f.name,f.color)
 return [kind==='ray'||kind==='flat'?.49:.14,.38+variation*.14]
}

// One movable specimen, shared lighting and identical optics for the small
// catalog prints and the full-screen interactive study. The light behind the
// dorsal fin keeps the dark species distinct from the water.
export function fishStage(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.1,12)
 const pivot=new T.Group(),body=new T.Group(),display=trophy(body)
 const key=new T.DirectionalLight(0xfff0d4,2.55),rim=new T.DirectionalLight(0xacfaff,2.65)
 const silhouette=new T.MeshBasicMaterial({color:0x265867,side:T.DoubleSide})
 key.position.set(-3,5,4)
 rim.position.set(3,4,-4)
 scene.add(pivot,key,rim,new T.HemisphereLight(0xe0ffff,0xb1d2ed,1.64))
 pivot.add(body)
 const distance=2.8
 camera.position.z=distance
 const size=new T.Vector3(),bounds=new T.Box3()
 let species=-1
 function pose({f,index,entry,donor}:CatchRow,exhibit:boolean,t:number,pitch:number,yaw:number){
  scene.overrideMaterial=entry||exhibit&&donor>=0?null:silhouette
  display(f.name,f.color,t)
  if(index!==species){
   species=index
   // Measure the real crest, barbels and fins once. Normalising each animated
   // pose separately would make the fish grow and shrink with every tail beat.
   pivot.rotation.set(0,0,0)
   body.position.set(0,0,0)
   pivot.updateMatrixWorld(true)
   bounds.setFromObject(body,true)
   bounds.getCenter(body.position).negate()
   bounds.getSize(size)
  }
  pivot.rotation.set(pitch,yaw,0,'YXZ')
  pivot.updateMatrixWorld(true)
 }
 function frame(w:number,h:number,x:number,y:number,availableW:number,availableH:number){
  const scale=.95*Math.min(availableW/size.x,availableH/size.y)
  camera.fov=T.MathUtils.radToDeg(2*Math.atan(h/(2*distance*scale)))
  camera.setViewOffset(w,h,w/2-x,h/2-y,w,h)
 }
 function dispose(){
  display.dispose()
  silhouette.dispose()
  species=-1
 }
 return {scene,camera,body,pose,frame,dispose}
}
