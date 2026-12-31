import * as T from 'three'
import {names,ids} from '../../world/land/terrain.ts'
import {rarityName,type Plant} from '../../world/halls/plants.ts'
import {waiting} from '../../world/halls/layout.ts'
import {previewStage} from '../draw/preview-stage.ts'
import {bugsFrom,isBugKind} from '../../world/halls/save.js'
import {bugModel} from '../wildlife/insect-model.ts'
import {plantModel} from './models.ts'
// Pictures of the real models, each drawn once.
const made=new Map<number,HTMLCanvasElement>()
let studio:{scene:T.Scene,camera:T.PerspectiveCamera,stage:ReturnType<typeof previewStage>}|undefined
function likeness(kind:number){
 const form=plantModel(kind,3).clone()
 if(isBugKind(kind)){const bug=bugModel(kind-bugsFrom).root;bug.scale.setScalar(.85);bug.position.set(0,.86,.05);bug.rotation.set(.75,.4,0);form.add(bug)}
 return form
}
export function picture(kind:number){
 let c=made.get(kind)
 if(!c){
  if(!studio){
   const scene=new T.Scene(),sun=new T.DirectionalLight(0xfff2dc,2.3);sun.position.set(-3,5,5);scene.add(sun,new T.HemisphereLight(0xffffff,0xc4d8a4,2.1))
   studio={scene,camera:new T.PerspectiveCamera(24,1,.1,30),stage:previewStage(184,184)}
  }
  const {scene,camera,stage}=studio,form=likeness(kind),box=new T.Box3().setFromObject(form),mid=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3())
  const far=Math.max(size.y*1.15,size.x,size.z)*2.75+.5
  camera.position.set(mid.x+far*.12,mid.y+far*.36,mid.z+far*.93);camera.lookAt(mid);scene.add(form);stage.render(scene,camera);form.removeFromParent()
  made.set(kind,c=stage.snapshot(184))
 }
 // One picture can stand in several lists at once.
 const copy=document.createElement('canvas');copy.width=copy.height=184;copy.setAttribute('aria-hidden','true');copy.getContext('2d')!.drawImage(c,0,0);return copy
}
export const badge=(p:Plant)=>`<em data-rarity="${p.rarity}">${rarityName[p.rarity]}</em>`
export const growing=(p:Plant)=>waiting(p.minutes*60)+' 뒤에 활짝'
export const islandOf=(p:Plant)=>names[ids.indexOf(p.region)]!
export function card(kind:number,title:string,lines:string,label?:string,disabled=false){
 const box=document.createElement('div');box.className='seedCard';box.dataset.kind=String(kind)
 box.innerHTML=`<i></i><div><b>${title}</b><p>${lines}</p></div>`+(label===undefined?'<span></span>':`<button type="button" ${disabled?'disabled':''}>${label}</button>`)
 box.querySelector('i')!.append(picture(kind));return box
}
export const miles=(n:number)=>n.toLocaleString('ko-KR')+'마일'
/** One square of a guide; what is still unknown stays a shadow. */
export function cell(kind:number,seen:boolean,name:string,below:string,label?:string){
 const box=document.createElement('div');box.className='guideCell';box.dataset.seen=String(seen);box.dataset.kind=String(kind)
 box.innerHTML='<i></i><b>'+name+'</b>'+below+(label?'<button type="button">'+label+'</button>':'');box.querySelector('i')!.append(picture(kind));return box
}
export function friendRow(title:string,note:string,label:string,go:()=>void){
 const row=document.createElement('div'),text=document.createElement('div'),b=document.createElement('b'),p=document.createElement('p'),a=document.createElement('button')
 row.className='seedCard friend';b.textContent=title;p.textContent=note;a.type='button';a.textContent=label;a.onclick=go;text.append(b,p);row.append(text,a);return row
}
