import * as T from 'three'
import {walkingHosts} from '../../residents/botta/botta.ts'
import {previewStage} from '../../draw/preview-stage.ts'
import type {Teacher} from '../../../world/cards/rooms/card-guide.ts'

// The two teachers are the same people who walk around the park, photographed
// once for their speech bubbles.
let faces:Partial<Record<Teacher,string>>|undefined
export function teacherFace(who:Teacher){
 if(!faces){
  faces={}
  const scene=new T.Scene();scene.add(new T.HemisphereLight(0xffffff,0xe6c3a4,2.4));const sun=new T.DirectionalLight(0xfff1dc,2);sun.position.set(-2,4,5);scene.add(sun)
  const hosts=walkingHosts(scene),stage=previewStage(192,192)
  for(const id of ['peace','spoon'] as const){
   for(const h of hosts)h.root.visible=h.root.name==='stroll-'+id
   const {root,emote}=hosts.find(h=>h.root.visible)!;root.position.set(0,0,0);root.rotation.set(0,.12,0);emote(true)
   const box=new T.Box3().setFromObject(root,true),h=box.max.y-box.min.y,half=h*.31,camera=new T.OrthographicCamera(-half,half,half,-half,.05,30)
   camera.position.set(0,box.max.y-half*.96,8);camera.lookAt(0,box.max.y-half*.96,0);stage.render(scene,camera);faces[id]=stage.snapshot(192).toDataURL()
  }
  scene.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()})
 }
 return faces[who]??''
}
