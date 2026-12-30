import * as T from 'three'
import {fish} from '../../world/fishing/catalog/fishing.ts'
import {pickedProduce} from '../farming/crops.ts'
import {fishStage,sideView} from '../fishing/catalog/fish-stage.ts'
import {menuPhoto} from '../icons/menu-photo.ts'
import {previewStage} from '../draw/preview-stage.ts'
import {photograph} from './barrel-photo.ts'

const taken=new Map<string,string>()
let tank:ReturnType<typeof fishStage>|undefined,plate:ReturnType<typeof previewStage>|undefined
function fishPicture(name:string){
 const index=fish.findIndex(f=>f.name===name),f=fish[index]
 if(!f)return ''
 tank??=fishStage();plate??=previewStage(168,112)
 tank.pose({f,index,entry:{count:1,total:1,best:1},donor:-1},false,4,...sideView(f))
 tank.frame(168,112,84,56,152,98);tank.camera.aspect=1.5;tank.camera.updateProjectionMatrix()
 plate.render(tank.scene,tank.camera)
 return plate.canvas.toDataURL('image/webp',.9)
}
// The same models that lie in the barrels and swim in the book.
export function goodPhoto(id:string){
 const [shelf,key]=id.split(':') as [string,string]
 if(shelf==='field')return menuPhoto(key==='0'?'flower':'mushroom')
 let url=taken.get(id)
 if(url===undefined){
  if(shelf==='fish')url=fishPicture(key)
  else{const model=new T.Group();pickedProduce(model,shelf==='fruit'?4+Number(key):Number(key));model.rotation.set(.1,.5,0);url=photograph(model,.35)}
  taken.set(id,url)
 }
 return '<svg viewBox="0 0 48 48" aria-hidden="true" style="background:url('+url+') center/contain no-repeat"></svg>'
}
