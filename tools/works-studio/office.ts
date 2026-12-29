import * as T from 'three'
import {officeModel,yardModel,jibModel,loadModel} from '../../src/render/build/office/model.ts'
export function row(){
 const yard=yardModel(),jib=jibModel(),load=loadModel();jib.position.set(-.9,7.6,-.9);jib.rotation.y=-.5;load.position.set(3.1,.9,0);jib.add(load);yard.add(jib)
 return [{name:'office',object:officeModel() as T.Object3D,x:2},{name:'yard',object:yard as T.Object3D,x:-5.3}]
}
