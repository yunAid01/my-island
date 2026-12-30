import * as T from 'three'
import {box,group,oval} from '../pets/toys.ts'
// Shared joinery proportions, shelf supports, price label holders and trim.
// All objects stay within their authored display footprint.
export function retailShelf(parent:T.Object3D,width:number,levels:readonly number[],depth=.55){
 const root=group(parent),wood=0x9a693f,light=0xd8ae77,trim=0xb88753
 const top=levels[levels.length-1]!+.5
 for(const side of [-1,1]){
  box(root,wood,side*(width/2-.07),top/2,0,.14,top,depth)
  box(root,trim,side*(width/2-.07),.1,0,.19,.2,depth+.05)
  for(const y of levels)oval(root,0xcba765,side*(width/2-.071),y-.062,depth/2+.008,.026,.028,.012)
 }
 box(root,light,0,top/2,-depth/2,width-.18,top,.07)
 for(const y of levels){
  box(root,light,0,y,0,width,.105,depth+.06)
  box(root,trim,0,y-.015,depth/2+.043,width,.085,.055)
 }
 return root
}
export function priceTag(parent:T.Object3D,x:number,y:number,z:number){
 box(parent,0xa47b49,x,y,z,.31,.15,.035)
 box(parent,0xfff5d2,x,y+.005,z+.023,.27,.113,.012)
 box(parent,0xc88e55,x-.036,y+.012,z+.032,.09,.021,.007)
}
