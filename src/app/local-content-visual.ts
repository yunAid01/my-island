import * as T from 'three'
import {buildCommunityArt,type CommunityArtId} from '../render/community-art/index.ts'
import {box} from '../render/pets/toys.ts'
import {constructionLift} from './local-construction-motion.ts'
import {facility,scaffold} from '../render/construction-prototype/facilities.ts'
import {itemModel} from '../render/construction-prototype/kit.ts'
import {botanicalPlant} from '../render/construction-prototype/botany.ts'
import {specialtyModel} from '../render/gear-dungeon/specialty-model.ts'
import type {ProjectKind,ItemKind} from '../world/construction/catalog.ts'
import type {Species,Stage} from '../world/construction/garden.ts'
import type {Specialty} from '../world/gear-dungeon/specialty-craft.ts'
import type {Site} from './local-content-state.ts'
const mapping:Record<Exclude<ProjectKind,'reclaim'>,CommunityArtId>={
 cafe:'cafe',deck:'fishing',camp:'camp',aquarium:'aquarium',conservatory:'greenhouse',tower:'tokyo-tower',park:'running',
 cinema:'cinema',spa:'spa',kitchen:'kitchen',theater:'theater',library:'library',observatory:'observatory',boardgame:'boardgame',
 cycle:'cycle',photo:'photo',makers:'makers',club:'club',gym:'gym',market:'market',music:'music',picnic:'picnic',
 'sky-tower':'sky-tower','paris-tower':'paris-tower',insect:'insect'
}
// Home art is scaled in authored terrain units; construction sites and movement
// use final world metres. Cancel the full home world matrix, including rise.
export function worldMetreLayer(home:T.Object3D){
 const layer=new T.Group();layer.name='local-content-actual-scene'
 home.updateWorldMatrix(true,false);layer.matrixAutoUpdate=false
 layer.matrix.copy(home.matrixWorld).invert();home.add(layer);layer.updateWorldMatrix(true,true)
 return layer
}
export function projectVisual(kind:ProjectKind,yaw=0){
 const id=kind==='reclaim'?undefined:mapping[kind],g=id?buildCommunityArt(id).root:new T.Group()
 if(!id)facility(g,kind)
 const b=new T.Box3().setFromObject(g),size=b.getSize(new T.Vector3()),scale=Math.min(1,7.2/Math.max(size.x,size.z))
 g.scale.setScalar(scale);g.rotation.y=yaw
 const rotated=new T.Box3().setFromObject(g).getSize(new T.Vector3());return {root:g,w:rotated.x+.25,d:rotated.z+.25}
}
export function anchor(g:T.Group,s:Site){
 const bounds=new T.Box3().setFromObject(g)
 g.position.x+=s.x-(bounds.min.x+bounds.max.x)*.5
 g.position.z+=s.z-(bounds.min.z+bounds.max.z)*.5
 g.position.y+=s.y-bounds.min.y
 return g
}
export function stageProject(parent:T.Group,s:Site,kind:ProjectKind,phase:string,yaw=0){
 let root:T.Group
 if(phase==='building'){
  root=new T.Group();const frame=scaffold(root),b=new T.Box3().setFromObject(frame).getSize(new T.Vector3())
  frame.scale.set(Math.min(1,s.w*.93/b.x),1,Math.min(1,s.d*.93/b.z))
  constructionLift(root,s.w,s.d)
 }
 else if(phase!=='complete'){root=new T.Group();for(const x of [-s.w*.45,s.w*.45])for(const z of [-s.d*.45,s.d*.45])box(root,0xe6bc6d,x,.35,z,.17,.7,.17);box(root,0xbca581,0,.02,0,s.w,.04,s.d)}
 else root=projectVisual(kind,yaw).root
 parent.add(anchor(root,s));return root
}
export function stageItem(parent:T.Group,s:Site,kind:ItemKind,yaw:number){const root=itemModel(parent,kind);root.rotation.y=yaw;return anchor(root,s)}
export function stagePlant(parent:T.Group,s:Site,species:Species,phase:Stage){const root=botanicalPlant(parent,species,phase);return anchor(root,s)}
export function stageTool(parent:T.Group,s:Site,c:Specialty){const root=specialtyModel(parent,c);return anchor(root,s)}
export function disposeVisual(root:T.Group){root.traverse(o=>{if(o instanceof T.Mesh&&o.userData.ownGeometry)o.geometry.dispose()});root.removeFromParent()}
