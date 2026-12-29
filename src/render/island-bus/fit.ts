import type * as T from 'three'

// Island heads are wider than a bus seat. Passengers are drawn a little smaller
// while they sit, so that nobody's hair sticks out through a post or the back.
export const riderSize=.78
export function riderFit(){
 const sized=new Map<T.Object3D,{own:number,kept:boolean}>()
 return {
  /** `u` runs from 0, outside, to 1, in the seat. Gives the size drawn. */
  fit(root:T.Object3D,u=1){
   const known=sized.get(root)??{own:root.scale.x,kept:true},size=known.own*(1+(riderSize-1)*u)
   known.kept=true;sized.set(root,known);root.scale.setScalar(size)
   return size
  },
  // Once a frame: whoever has not sat since the last time is as big as ever.
  settle(){for(const [root,s] of sized)if(s.kept)s.kept=false;else{root.scale.setScalar(s.own);sized.delete(root)}}
 }
}
