import * as T from 'three'
import {petTrails} from '../../world/pets/pet-clothes.ts'
import type {CharmId} from '../../world/pets/pet-shop.ts'
import {charmSample} from './pet-charm.ts'
import {petModel} from './pet-model.ts'
import {previewStage} from '../draw/preview-stage.ts'
import {motif} from '../wardrobe/season-motifs.ts'
import {group} from './toys.ts'

// Small pictures of the real sets on the white pup, each drawn once.
export function studioLight(scene:T.Scene){
 scene.add(new T.HemisphereLight(0xffffff,0xe6c3a4,2.3));const sun=new T.DirectionalLight(0xfff1dc,2.2);sun.position.set(-2.5,4.5,5);scene.add(sun)
}
export function petPictures(){
 let room:{scene:T.Scene,camera:T.OrthographicCamera,model:ReturnType<typeof petModel>,stage:ReturnType<typeof previewStage>}|undefined
 const made=new Map<string,HTMLCanvasElement>()
 const copy=(c:HTMLCanvasElement)=>{const n=document.createElement('canvas');n.width=c.width;n.height=c.height;n.getContext('2d')!.drawImage(c,0,0);return n}
 function open(){
  if(room)return room
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-.86,.86,.86,-.86,.05,14);studioLight(scene)
  camera.position.set(0,2.2,6);camera.lookAt(0,.8,0)
  const model=petModel(scene,'boksul');model.root.rotation.y=-.22
  return room={scene,camera,model,stage:previewStage(176,176)}
 }
 return {
  ready:(key:string)=>made.has(key),
  outfit(n:number){
   const key='c'+n;let c=made.get(key)
   if(!c){const r=open();r.model.root.visible=true;r.model.dress(`shop-${n}`);r.model.move(.5,0,.04);r.stage.render(r.scene,r.camera);made.set(key,c=r.stage.snapshot(176));r.model.dress('base')}
   return copy(c)
  },
  charm(n:CharmId){
   const key='j'+n;let c=made.get(key)
   if(!c){
    const r=open(),g=charmSample(r.scene,n);r.model.root.visible=false;g.position.set(0,.78,1.2);g.scale.setScalar(3.4)
    r.stage.render(r.scene,r.camera);made.set(key,c=r.stage.snapshot(176));g.removeFromParent();r.model.root.visible=true
   }
   return copy(c)
  },
  trail(n:number){
   const key='t'+n;let c=made.get(key)
   if(!c){
    const r=open(),g=group(r.scene,0,.8,1.2);r.model.root.visible=false
    const [kind,colors]=([['heart',[0xf2577d,0xff9db4,0xffc2d0]],['plum',[0xffb3c8,0xffd9e3,0xf78fb0]],['star',[0xffcf4a,0xffe79a,0xffb93c]],['dot',[0x9fdcff,0xd9c2ff,0xffc4e2]]] as const)[n]!
    for(const [i,[x,y,s]] of ([[-.18,-.2,.4],[.36,.12,.27],[-.26,.44,.19]] as const).entries()){const m=motif(g,kind,colors[i]!,s);m.position.set(x,y,0);m.rotation.z=.2-.25*i}
    r.stage.render(r.scene,r.camera);made.set(key,c=r.stage.snapshot(176));g.removeFromParent();r.model.root.visible=true
   }
   return copy(c)
  },
  count:petTrails.length
 }
}
