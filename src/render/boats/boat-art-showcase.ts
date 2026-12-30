import {nativeArtShowcase} from '../atelier/native-art-showcase.ts'
import {personalCraftOrder,personalBoats,isPersonalCraft} from '../../world/boats/personal-fleet.ts'
import {personalVessel} from './personal-vessels.ts'
export function boatArtShowcase(allowed:(id:string)=>boolean,choose:(id:string)=>void,label?:((id:string)=>string),detail?:((id:string)=>string)){
 nativeArtShowcase({title:'꾸익 선박 구매점 · 3D 디자인 전시',choices:personalCraftOrder.map(id=>({id,name:personalBoats[id].name})),
  build:id=>{if(!isPersonalCraft(id))throw new Error('Unknown boat model');return personalVessel(id)},
  actionLabel:label??'보유 등급 외형으로 선택',detail,canSelect:allowed,select:choose})
}