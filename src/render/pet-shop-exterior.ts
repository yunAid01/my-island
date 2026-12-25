import type * as T from 'three'
import {petShopSite} from '../world/pet-shop-site.ts'
import {ground,span,rise} from '../world/journey.ts'
import {joiner,slope} from './house-kit.ts'
import {group,box,oval,batch} from './toys.ts'
import {wallSign} from './shop-room.ts'
export function petShopExterior(home:T.Object3D){
 const {x,z}=petShopSite,root=group(home,x/span,(ground('home',0,x,z)??0)/rise,z/span)
 root.name='mongsil-pet-shop';root.scale.set(1/span,1/rise,1/span)
 const k=joiner(192),mint=0x588d79,wood=0xa5694e,cream=0xffe8cf
 k.box(wood,0,.14,0,1.9,.27,2.65,undefined,.03)
 k.box(cream,0,1.38,-.1,1.82,2.45,2.48)
 for(const side of [-1,1]){k.box(wood,side*.9,1.4,.98,.11,2.5,.17);k.box(mint,side*.61,.58,1.165,.45,.65,.09)}
 k.box(0x8a6c53,0,1.11,1.184,.70,1.83,.075)
 k.box(0x91cfbf,0,1.4,1.23,.55,.85,.021)
 k.box(wood,0,.54,1.23,.55,.63,.045)
 k.ball(0xf6c55c,.24,.96,1.269,.045)
 k.within(0,0,-.08,{},()=>k.gable({line:slope(1.27,.75,5,.22),y:2.61,half:1.08,fill:cream,wall:.91,trim:wood,colors:[0x70a597,0x599080,0x85b5a2],tile:'round',step:.26}))
 k.valance([0xf6aab3,cream],0,2.45,1.16,1.94,9,.16)
 for(const side of [-1,1]){
  k.box(wood,side*.65,1.58,1.205,.4,.73,.08)
  k.box(0x9bcece,side*.65,1.58,1.25,.31,.63,.025)
  k.box(cream,side*.65,1.58,1.28,.025,.63,.014)
 }
 root.add(k.bake('pet-shop-facade'))
 wallSign(root,'\ubabd\uc2e4 \ud3ab\uc0f5',1.55,.38,0,2.92,1.14,['#fff0df','#8cbaaa','#425e51'])
 const emblem=group(root,0,3.45,1.06)
 oval(emblem,0xe9ae84,0,0,0,.18,.145,.055)
 for(const [i,dx] of [-.18,-.065,.065,.18].entries())oval(emblem,0xf5c8a3,dx,.17+.055*(i===1||i===2?1:0),.02,.066,.076,.052)
 batch(emblem);return root
}
