import * as T from 'three'
import {snowCap} from './snow-form.ts'

const box=new T.Box3(),size=new T.Vector3(),mid=new T.Vector3(),back=new T.Matrix4(),way=new T.Matrix4()
/** Snow on one friend. It rides on their head and leans with their body; the
 * character's own animation sets the body afresh every frame before this. */
export function snowed(){
 let heap:ReturnType<typeof snowCap>|undefined,head:T.Object3D|undefined
 function clear(){heap?.cap.removeFromParent();head=undefined}
 function put(root:T.Object3D){
  const next=root.getObjectByName('portrait-head')
  if(!next)return
  heap??=snowCap()
  // Fit the heap to today's hair and hat, measured in the head's own space.
  next.updateWorldMatrix(true,true);back.copy(next.matrixWorld).invert();box.makeEmpty()
  next.traverseVisible(o=>{
   if(!(o instanceof T.Mesh))return
   o.geometry.boundingBox??(o.geometry.computeBoundingBox())
   box.union(new T.Box3().copy(o.geometry.boundingBox!).applyMatrix4(way.multiplyMatrices(back,o.matrixWorld)))
  })
  if(box.isEmpty())return
  box.getSize(size);box.getCenter(mid)
  // Ears and ponytails stick out further than the hair the snow lies on.
  const r=Math.min(1,Math.max(.4,Math.min(size.x,size.z)*.61))
  heap.cap.position.set(mid.x,box.max.y-r*.36,mid.z);heap.cap.userData.r=r
  next.add(heap.cap);head=next
 }
 function draw(root:T.Object3D,{cover,reel,shake}:{cover:number,reel:number,shake:number},away:number,nose:boolean,t:number){
  const body=root.getObjectByName('portrait-body')
  if(body&&(reel||shake)){
   const turn=away-root.rotation.y
   body.rotation.z-=Math.sin(turn)*reel;body.rotation.x+=Math.cos(turn)*reel
   body.position.y+=.16*reel
   body.rotation.y+=.34*Math.sin(t*31)*shake
  }
  if(cover>0&&!head)put(root)
  if(!heap||!head)return
  const {cap}=heap,r=cap.userData.r as number
  cap.visible=cover>.02;heap.nose.visible=nose
  cap.scale.set(r*(.55+.46*cover),r*(.42+.08*cover),r*(.55+.46*cover))
 }
 return {draw,clear}
}
