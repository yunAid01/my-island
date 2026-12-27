import type * as T from 'three'
import {sculpture,shoeFinish} from '../visual/resident-sculpture.ts'

let sample:T.Mesh|undefined
export function jinjuShoe(parent:T.Group,name:string){
 if(!sample){
  const s=sculpture(shoeFinish)
  s.rings(0x664224,[[0,.079,.122,0,.037],[.011,.098,.147,0,.041],[.024,.099,.148,0,.041]],20,.83)
  s.rings(0xbd9247,[[.023,.1,.149,0,.041],[.031,.1,.15,0,.041]],20,.83)
  s.rings(0xa27932,[[.03,.099,.15,0,.04],[.065,.098,.146,0,.04],[.089,.09,.132,0,.033],
   [.107,.083,.108,0,.016],[.122,.076,.088,0,.004],[.139,.067,.074]],20,.83)
  s.rings(0x855324,[[.13,.074,.082],[.148,.072,.079],[.151,.063,.072]],18,.85)
  sample=s.mesh(parent,name)
  sample.removeFromParent()
 }
 const shoe=sample.clone()
 shoe.name=name;parent.add(shoe)
 return shoe
}
