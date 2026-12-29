import {carModel,twoWheeler} from './preview-road.ts'
import {dragonPreview,gardenCrawler,giantTeddy,mechaModel,ufoModel} from './preview-fantasy.ts'
import type {PreviewRig} from './preview-geometry.ts'
import type {PreviewVehicle} from '../../world/garage-preview/catalog.ts'
export function buildPreviewVehicle(vehicle:PreviewVehicle):PreviewRig{
 if(vehicle.kind==='road')return twoWheeler(vehicle)
 if(vehicle.kind==='car')return carModel(vehicle)
 switch(vehicle.id){
  case 'king-bear':return giantTeddy(vehicle)
  case 'king-dragon':return dragonPreview()
  case 'ufo':return ufoModel(vehicle)
  case 'cute-mecha':return mechaModel(vehicle)
  case 'puff-crawler':return gardenCrawler(vehicle)
  default:throw new Error('Unknown preview vehicle')
 }
}
