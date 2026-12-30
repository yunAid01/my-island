import * as T from 'three'
import type {BarrelKind} from '../../world/gifts/gift-store.js'
import {previewStage} from '../draw/preview-stage.ts'
import {barrelModel} from './barrel-models.ts'

// Shop pictures of the barrels are taken from the real models, once each.
const photos=new Map<BarrelKind,string>()
let studio:{scene:T.Scene,lens:T.PerspectiveCamera,stage:ReturnType<typeof previewStage>}|undefined
export function photoStudio(){
 if(studio)return studio
 const scene=new T.Scene(),lens=new T.PerspectiveCamera(24,1,.1,20),sun=new T.DirectionalLight(0xfff0d8,2.7)
 sun.position.set(-3,6,5);scene.add(sun,new T.HemisphereLight(0xffffff,0xd9bd92,1.9))
 return studio={scene,lens,stage:previewStage(144,144)}
}
export function photograph(model:T.Object3D,rise=.62){
 const {scene,lens,stage}=photoStudio(),box=new T.Box3().setFromObject(model),middle=box.getCenter(new T.Vector3()),r=box.getBoundingSphere(new T.Sphere()).radius
 scene.add(model)
 lens.position.set(0,rise,1).normalize().multiplyScalar(r/Math.sin(T.MathUtils.degToRad(12))*.94).add(middle);lens.lookAt(middle)
 stage.render(scene,lens);scene.remove(model)
 return stage.canvas.toDataURL('image/webp',.92)
}
export function barrelPhoto(kind:BarrelKind){
 let url=photos.get(kind)
 if(!url){const model=barrelModel(kind);model.rotation.y=-.3;url=photograph(model);photos.set(kind,url)}
 return '<svg viewBox="0 0 48 48" aria-hidden="true" style="background:url('+url+') center/contain no-repeat"></svg>'
}
