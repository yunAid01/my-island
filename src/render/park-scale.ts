import type * as T from 'three'

// 꾸버랜드 is built at the island's own scale; walking people are drawn at
// this fraction so the rides, trees and plazas read about 1.6 times larger
// around them. World rules and distances are unchanged.
export const parkPeople=.62

// Park hosts and ride staff are built once by their own modules; shrink their
// roots here so the modules stay untouched.
export function shrinkParkPeople(scene:T.Object3D){
 scene.traverse(o=>{if(/^(stroll-|park-attendant-)/.test(o.name))o.scale.multiplyScalar(parkPeople)})
}
