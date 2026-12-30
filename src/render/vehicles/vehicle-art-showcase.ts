import {isLocalLand} from '../../world/vehicles/local-transport.ts'
import {nativeVariant} from '../garage/native-variant.ts'
import {nativeArtShowcase} from '../atelier/native-art-showcase.ts'
import {previewCatalog,previewVehicle} from '../../world/garage-preview/catalog.ts'
import {buildPreviewVehicle} from '../garage/preview-vehicle.ts'
import {setGarageArt} from '../garage/art-choice.ts'
export function vehicleArtShowcase(onExhibit:()=>void,local?:{allowed:(id:string)=>boolean,choose:(id:string)=>void,label:(id:string)=>string,detail:(id:string)=>string}){
 nativeArtShowcase({title:'탈것 구매점 · 3D 디자인 전시',choices:previewCatalog,
  build:id=>{const v=previewVehicle(id);if(!v)throw new Error('Unknown art model');return local&&isLocalLand(id)?nativeVariant(id):buildPreviewVehicle(v)},
  actionLabel:local?.label,canSelect:local?.allowed,detail:local?.detail,select:id=>{if(local)local.choose(id);else if(setGarageArt(id))onExhibit()}})
}