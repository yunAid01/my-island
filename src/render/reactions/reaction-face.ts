import * as T from 'three'
import type {Emotion} from '../../world/reactions/reaction.ts'
import {nativeLayout,neighborLayout,reactionInk} from './reaction-ink.ts'
const supported=new Set(['face','neighbor-face'])
type Active={base:T.MeshStandardMaterial,frame:T.MeshStandardMaterial,kind:Emotion}
const frames=new WeakMap<T.Mesh,Active>()
export function reactionTarget(root:T.Object3D){
 const head=root.getObjectByName('portrait-head')
 let face:T.Mesh|undefined
 head?.traverseVisible(o=>{if(o instanceof T.Mesh&&supported.has(o.name)&&o.material instanceof T.MeshStandardMaterial&&o.material.map?.image)face=o})
 return face
}
export function clearReaction(mesh:T.Mesh){
 const old=frames.get(mesh);if(!old)return
 if(mesh.material===old.frame)mesh.material=old.base
 old.frame.map?.dispose();old.frame.dispose();frames.delete(mesh)
}
export function reactionFace(root:T.Object3D,kind:Emotion|undefined,park=false){
 const mesh=reactionTarget(root)
 if(!mesh)return false // Individually authored drawn UVs are NOT guessed.
 if(!kind){clearReaction(mesh);return true}
 const old=frames.get(mesh)
 if(old?.kind===kind){mesh.material=old.frame;return true}
 const current=mesh.material
 const base=current instanceof T.MeshStandardMaterial&&!current.userData.reaction?current:old?.base
 const source=base?.map?.image
 if(typeof document==='undefined'||!source||!base)return false
 clearReaction(mesh)
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512
 const c=canvas.getContext('2d')!;c.drawImage(source,0,0,512,512)
 const pixel=c.getImageData(0,0,1,1).data,skin='rgb('+Array.from(pixel.slice(0,3)).join(',')+')'
 c.scale(2,2);reactionInk(c,kind,mesh.name==='face'?nativeLayout(park):neighborLayout,skin)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const frame=base.clone();frame.map=map;frame.userData={...base.userData,reaction:kind}
 frames.set(mesh,{base,frame,kind});mesh.material=frame;return true
}
