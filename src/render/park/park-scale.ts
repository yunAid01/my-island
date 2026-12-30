import * as T from 'three'
import {Box3,Vector3} from 'three'

// 꾸버랜드 is built at the island's own scale; walking people are drawn at
// this fraction so the rides, trees and plazas read about 1.6 times larger
// around them. World rules and distances are unchanged.
export const parkPeople=.62

// Park hosts and ride staff are built once by their own modules; shrink their
// roots here so the modules stay untouched.
export function shrinkParkPeople(scene:T.Object3D){
 scene.traverse(o=>{if(/^(stroll-|park-attendant-)/.test(o.name))o.scale.multiplyScalar(parkPeople)})
}

// Props built for full-size people (carts, booths, the perimeter fence) are
// scaled by the same factor around the base of their footprint, so they stay
// on the same spot. Many are merged meshes in world space, which is why the
// pivot comes from the bounds rather than the object's origin.
const fitted:Record<string,'all'|'height'>={
 'park-popcorn-cart':'all','park-ticket-booth':'all','park-photo-booth':'all','park-fence':'height'
}
export function fitParkProps(scene:T.Object3D){
 const box=new Box3(),base=new Vector3()
 scene.updateMatrixWorld(true)
 const list:T.Object3D[]=[]
 scene.traverse(o=>{if(fitted[o.name]&&!o.userData.fitParkProps)list.push(o)})
 for(const o of list){
  box.setFromObject(o)
  if(box.isEmpty())continue
  box.getCenter(base);base.y=box.min.y
  if(o.parent)o.parent.worldToLocal(base)
  const k=parkPeople,all=fitted[o.name]==='all'
  o.position.set(all?base.x+(o.position.x-base.x)*k:o.position.x,base.y+(o.position.y-base.y)*k,all?base.z+(o.position.z-base.z)*k:o.position.z)
  if(all)o.scale.multiplyScalar(k);else o.scale.y*=k
  o.userData.fitParkProps=true
  o.updateMatrixWorld(true)
 }
}
