import {shopRoom,priceCards,wallSign} from './shop-room.ts'
import {interior} from '../world/shop-interiors.ts'
import {charms,isCharm} from '../world/pet-shop.ts'
import {joiner} from './house-kit.ts'
import {group} from './toys.ts'
import {counter,till,breathe} from './shop-goods.ts'
import {charmSample,showPetCharm} from './pet-charm.ts'
import {petModel} from './pet-model.ts'
import {animalFigure} from './animal-crew.ts'
import type {ShopScene} from './shop-goods.ts'
export function petShopRoom():ShopScene{
 const {x,z,stands}=interior('pets')
 const {scene,light}=shopRoom(804,{floor:'board',floorColors:[0xe3b88a,0xf0c99a,0xd9af83],wall:0xffe8dd,panel:0x8db9a7,trim:0xa87458,rug:[0xf5ecd6,0x97c6b2,0xe9a8b1],back:0x456b62,windows:[-2.7,2.7]},x,z)
 const root=group(scene),k=joiner(809)
 const top=counter(k,0,-1.9,1.2,0x79b5a0,0xf4d2ae)
 till(k,.72,top,-2.35,0xde8d99)
 for(const s of stands){
  const id=Number(s.id)
  if(!isCharm(id))continue
  k.box(0xb57c55,s.x,.1,s.z,1.12,.2,1.15,undefined,.08)
  k.box(0xf3cdaa,s.x,.48,s.z,1.04,.72,1.05,undefined,.07)
  k.box(0x719b8e,s.x,.89,s.z,1.14,.11,1.15,undefined,.06)
  const plinth=group(root,s.x,.99,s.z)
  const sample=charmSample(plinth,id);sample.scale.setScalar(2.25);sample.position.y=.34
 }
 const model=petModel(scene,'boksul');model.root.position.set(-3.6,.18,-2.9);model.root.scale.setScalar(.78);model.dress('sheep');showPetCharm(model.root,46)
 k.box(0xd7a577,-3.6,.075,-2.9,1.05,.16,1.03,undefined,.08)
 root.add(k.bake('pet-shop-displays'))
 wallSign(root,'\ubabd\uc2e4 \ud3ab\uc0f5\n\ud3ab \uc561\uc138\uc11c\ub9ac',2.55,.75,0,2.62,-z+.05,['#fff0df','#8cbaaa','#425e51'])
 priceCards(root,stands.filter(s=>isCharm(Number(s.id))).map(s=>({text:charms[Number(s.id) as keyof typeof charms].name,cost:s.cost+'\ub9c8\uc77c',x:s.x,y:.94,z:s.z+.62})))
 const keeper=animalFigure(root,'rabbit',0xf2aab4);keeper.model.position.set(0,.22,-2.95)
 return {scene,light,tick:t=>breathe(keeper,t)}
}
