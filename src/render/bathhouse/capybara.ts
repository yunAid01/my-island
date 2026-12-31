import * as T from 'three'
import {ball,melt,limb,sculpt} from '../parts/soft-form.ts'
import {animalFigure} from '../people/animal-crew.ts'
import {joinLateAnimals} from '../plaza/town-animals.ts'

const skin=new T.MeshStandardMaterial({name:'yuzu',vertexColors:true,roughness:.6})
let fruit:T.BufferGeometry|undefined
/** A capybara up to the chest in warm water, asleep more often than not, yuzu on its head. */
export function capybara(root:T.Object3D,x:number,y:number,z:number,yaw:number){
 joinLateAnimals()
 const {model,head,eyes,arms}=animalFigure(root,'capybara',1)
 model.position.set(x,y,z);model.rotation.y=yaw;model.scale.setScalar(.92)
 fruit??=sculpt([{form:ball(0,.09,0,.115,.1,.115),paint:0xf6c22e,cell:.03},{form:melt(.01,limb([[0,.17,0],[.01,.215,0]],[.012,.01]),ball(.05,.205,0,.05,.012,.026,.3)),paint:0x5f9a4b,cell:.014}])
 const yuzu=new T.Mesh(fruit,skin);yuzu.position.set(0,.565,-.03);head.add(yuzu)
 return (t:number)=>{
  model.position.y=y+.02*Math.sin(t*.9)
  head.rotation.set(.05+.05*Math.sin(t*.9+.6),.12*Math.sin(t*.23),.04*Math.sin(t*.41))
  // Eyes half shut most of the time, open for a look now and then.
  eyes.scale.y=Math.sin(t*.37)>.72?1:.16
  for(const [i,a] of arms.entries())a.rotation.x=-.5+.08*Math.sin(t*.9+i)
 }
}
