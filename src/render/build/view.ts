import {viewHeight,viewWidth} from '../draw/view-size.ts'
import * as T from 'three'
import type {Site,Standing} from '../../world/build/site.ts'
import {local,place} from '../../world/build/shape.ts'

export type Hit={x:number,z:number,y:number,on?:Standing}
const ray=new T.Raycaster(),point=new T.Vector2()
// The building table's own camera: slide, pinch and turn, with the panel kept
// clear, and a finger on the glass read back as a place on the island.
export function buildView(ground:(x:number,z:number)=>number|null,home:{x:number,z:number}){
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,260),focus=new T.Vector3(home.x,0,home.z)
 let yaw=0,shown=0,scale=34,top=0,bottom=innerHeight
 function frame(t=1){
  shown=Math.abs(yaw-shown)<.002?yaw:shown+(yaw-shown)*t
  focus.x=T.MathUtils.clamp(focus.x,home.x-62,home.x+62);focus.z=T.MathUtils.clamp(focus.z,home.z-62,home.z+62)
  camera.position.set(focus.x+48*Math.sin(shown),62,focus.z+48*Math.cos(shown));camera.lookAt(focus)
  const y=(top+bottom)/2
  Object.assign(camera,{left:-viewWidth()/(2*scale),right:viewWidth()/(2*scale),top:y/scale,bottom:(y-viewHeight())/scale})
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  return camera
 }
 function aim(px:number,py:number){ray.setFromCamera(point.set(px/viewWidth()*2-1,1-py/viewHeight()*2),camera);return ray.ray}
 // Where the line of sight crosses one level.
 function level(px:number,py:number,y:number){
  const {origin:o,direction:d}=aim(px,py),k=(y-o.y)/d.y
  return {x:o.x+d.x*k,z:o.z+d.z*k}
 }
 function floor(px:number,py:number):Hit{
  let y=0,at=level(px,py,0)
  for(let i=0;i<4;i++){y=Math.max(-2,ground(at.x,at.z)??0);at=level(px,py,y)}
  return {...at,y}
 }
 function pick(px:number,py:number,site:Site,skip?:Standing):Hit{
  const land=floor(px,py),{origin:o,direction:d}=aim(px,py)
  let best:Standing|undefined,near=(land.y-o.y)/d.y+.25
  const cast=(s:Standing,from:number,to:number,x:number,w:number,dd:number,z=0)=>{
   const [ox,oz]=local(s,o.x,o.z),[ex,ez]=local(s,o.x+d.x,o.z+d.z),dir=[ex-ox,d.y,ez-oz],org=[ox-x,o.y-s.y,oz-z],lo=[-w/2,from,-dd/2],hi=[w/2,to,dd/2]
   let a=0,b=Infinity
   for(let i=0;i<3;i++){
    if(Math.abs(dir[i]!)<1e-9){if(org[i]!<lo[i]!||org[i]!>hi[i]!)return;continue}
    const u=(lo[i]!-org[i]!)/dir[i]!,v=(hi[i]!-org[i]!)/dir[i]!
    a=Math.max(a,Math.min(u,v));b=Math.min(b,Math.max(u,v))
   }
   if(a<=b&&a<near){near=a;best=s}
  }
  for(const s of site.standing){
   if(s===skip)continue
   // Thin rails and flat slabs get a little extra to hold on to.
   for(const q of s.kind.bulk?[...s.kind.solids,...s.kind.bulk]:s.kind.solids.length?s.kind.solids:[{...s.kind.base,to:s.kind.flat?.06:.6}])cast(s,q.from??0,q.to,q.x??0,Math.max(.3,q.w),Math.max(.3,q.d),q.z)
  }
  return best?{x:o.x+d.x*near,y:o.y+d.y*near,z:o.z+d.z*near,on:best}:land
 }
 // Pointing anywhere at something flat-topped means on top of it.
 function rest(hit:Hit,px:number,py:number):Hit{
  const s=hit.on,b=s?.kind.top
  if(!s||!b)return hit
  const y=s.y+b.to,at=level(px,py,y),[u,v]=local(s,at.x,at.z),w=(s.kind.run??b.w)/2-.05,dd=b.d/2-.05
  const [x,z]=place(s,T.MathUtils.clamp(u,-w,w),s.kind.run?0:T.MathUtils.clamp(v,(b.z??0)-dd,(b.z??0)+dd))
  return {x,z,y,on:s}
 }
 return {
  camera,focus,frame,level,floor,pick,rest,
  area(a:number,b:number){top=a;bottom=b},
  pan(dx:number,dy:number){
   const c=Math.cos(shown),s=Math.sin(shown),u=-dx/scale,v=-dy/scale*1.27
   focus.x+=u*c+v*s;focus.z+=-u*s+v*c
  },
  zoom(k:number){scale=T.MathUtils.clamp(scale*k,9,110)},
  fit(width:number){scale=T.MathUtils.clamp(width/26,15,46)},
  turn(){yaw+=Math.PI/4},
  go(x:number,z:number){focus.set(x,0,z)}
 }
}
export type BuildView=ReturnType<typeof buildView>
