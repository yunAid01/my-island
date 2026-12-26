import * as T from 'three'

// Measured neutral player 'home-outfit' and stride-boot in rig units.
// Keep the shoulder line fixed; retarget the original clothing above and
// below it independently rather than stretching a face, arm or prop.
export const homeBody={hem:.304,shoulder:.81,collar:.926}
export const homeBoot={width:.323,height:.259,depth:.451}
export function fitHomeBody(body:T.Group){
 const garments=body.children.filter((o):o is T.Mesh=>o instanceof T.Mesh)
 let low=Infinity,high=-Infinity
 for(const m of garments){
  m.geometry.computeBoundingBox()
  const b=m.geometry.boundingBox!
  low=Math.min(low,m.position.y+b.min.y*m.scale.y)
  high=Math.max(high,m.position.y+b.max.y*m.scale.y)
 }
 const {hem,shoulder,collar}=homeBody
 if(low>=shoulder||high<=shoulder)return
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
