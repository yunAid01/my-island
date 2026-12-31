import * as T from 'three'
import {plush} from '../../people/idle-life.ts'
import {textured} from '../../parts/material-grain.ts'

// Measured neutral player 'home-outfit' and stride-boot in rig units.
// Keep the shoulder line fixed; retarget the original clothing above and
// below it independently rather than stretching a face, arm or prop.
export const homeBody={hem:.304,shoulder:.81,collar:.926}
export const homeBoot={width:.323,height:.259,depth:.451}
export const homeHeadY=1.39
export function fitPortrait(head:T.Group,face:T.Mesh){
 const g=face.geometry
 if(!g.boundingBox)g.computeBoundingBox()
 const size=g.boundingBox!.getSize(new T.Vector3()).multiply(face.scale)
 head.scale.set(1.48/size.x,1.159/size.y,1.251/size.z)
 head.position.y=homeHeadY
}

// Authored headgear, facial ink and ears stay in skull space. Only clothing
// follows the change of frame. A floor-length garment keeps its long hem.
export function fitResident(body:T.Group,head:T.Group,face:T.Mesh,pair:readonly {arm:T.Group,side:number}[],tailored:boolean){
 fitPortrait(head,face)
 for(const piece of head.children){
  if(piece instanceof T.Mesh&&['club-hair','clerk-hair','sister-hair'].includes(piece.name))plush(textured(piece.material,'hair'),'locks')
 }
 for(const {arm,side} of pair)arm.position.set(side*.377,homeBody.shoulder,0)
 if(!tailored){
  for(const o of body.children)if(o.name==='folk-outfit'||o.name==='new-body')o.scale.set(1.42,1,1.36)
 }
 fitHomeBody(body,tailored)
}
export function fitHomeBody(body:T.Group,tailored=true){
 const garments=body.children.filter((o):o is T.Mesh=>o instanceof T.Mesh&&(tailored||o.name==='folk-outfit'||o.name==='new-body'))
 let low=Infinity,high=-Infinity
 for(const m of garments){
  m.geometry.computeBoundingBox()
  const b=m.geometry.boundingBox!
  low=Math.min(low,m.position.y+b.min.y*m.scale.y)
  high=Math.max(high,m.position.y+b.max.y*m.scale.y)
 }
 const {hem,shoulder,collar}=homeBody
 if(low<.2||low>=shoulder||high<=shoulder)return
 const below=(shoulder-hem)/(shoulder-low),above=(collar-shoulder)/(high-shoulder)
 for(const m of garments){
  const g=m.geometry.clone(),p=g.getAttribute('position'),n=g.getAttribute('normal'),v=new T.Vector3()
  for(let i=0;i<p.count;i++){
   const y=m.position.y+p.getY(i)*m.scale.y,k=y<shoulder?below:above
   p.setY(i,(shoulder+(y-shoulder)*k-m.position.y)/m.scale.y)
   if(n){v.fromBufferAttribute(n,i);v.y/=k;v.normalize();n.setXYZ(i,v.x,v.y,v.z)}
  }
  g.computeBoundingBox();g.computeBoundingSphere();m.geometry=g
 }
}
