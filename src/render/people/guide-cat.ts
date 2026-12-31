import * as T from 'three'
import {contactShade} from '../sky/daylight.ts'
import type {Region} from '../../world/land/terrain.ts'
import {loafCat} from './guide-cat/loaf-cat.ts'

/** The harbor guide keeps one actor and swaps its coat as visitors change island. */
export function guideCat(scene:T.Object3D){
 const root=new T.Group();root.name='harbor-guide';scene.add(root)
 const shade=contactShade(root,1.5)
 shade()
 const cats=new Map<Region,ReturnType<typeof loafCat>>()
 let now:ReturnType<typeof loafCat>|undefined
 return {root,busy:()=>!!now?.busy(),doing:()=>now?.doing(),animate(t:number,d:number,greet:boolean,id:Region,turn=0,talking=false){
  now=cats.get(id)
  if(!now){now=loafCat(id);cats.set(id,now);root.add(now.root)}
  for(const [key,other] of cats)other.root.visible=key===id
  shade(now.animate(t,d,greet,turn,talking))
 }}
}
