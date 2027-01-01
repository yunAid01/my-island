import * as T from 'three'
import {photoFrame} from '../../render/icons/photo-props.ts'
import {photoWallSite} from '../../world/photo-album.ts'
import {names as regionNames,ids,type Region} from '../../world/land/terrain.ts'
import {finished,loadPhoto} from '../../render/photos/compose.ts'
import {photoBook,refusals} from '../../render/photos/book.ts'
import {photoLimits} from '../../world/photos/album.js'
import {tripodCamera} from './camera.ts'
import {photoShelf} from './store.ts'
import {retried} from './retried.ts'

// The player's camera and album, joined to the island. It arrives a little after the island itself.
export type PhotoContext={
 token:string,scope:string,seat:()=>number,names:readonly string[],notice:(text:string)=>void,
 scene:T.Scene,renderer:T.WebGLRenderer,drawWorld:(view:T.Camera)=>void,view:HTMLElement,hud:HTMLElement,player:()=>T.Object3D,
 place:()=>{id:Region,seed:number},ground:(x:number,z:number)=>number|null,free:()=>boolean,reset:()=>void,pose:()=>void,wave:()=>void,
 room:T.Scene,ownRoom:()=>boolean,frameWall:()=>{width:number,depth:number}|undefined
}
export type Hung={id:string,seat:number,picture:HTMLCanvasElement|HTMLImageElement}
export function islandPhotos(o:PhotoContext){
 const shelf=photoShelf(o.token,o.scope,o.seat,()=>o.names.length),placeName=(id:string)=>regionNames[ids.indexOf(id as Region)]??'섬'
 let version=0,framed:ReturnType<typeof photoFrame>|undefined,taken=-1
 const pictures=new Map<string,Hung['picture']>()
 const book=photoBook({shelf,names:o.names,places:placeName,changed:()=>{version++}})
 const camera=tripodCamera({...o,album:()=>void book.show(false),busy:book.opened,async full(){
  // Asked before the count, not after it: nobody poses for a photo that has no room.
  try{taken=(await shelf.list()).length;return taken>=photoLimits(o.names.length).album}catch{return false}
 },async keep(photo){
  const no=await shelf.change({op:'add',...photo});version++
  o.notice(no?refusals[no]:'찰칵! 사진첩에 담았어. 문화의 거리 사진관에서 예쁘게 꾸며 봐.')
 }})
 /** Finished pictures from the studio's wall, each made only once. */
 async function hung():Promise<{photos:Hung[],whole:boolean}>{
  const list=await shelf.wall(),out:Hung[]=[]
  const small=await shelf.thumbs(list)
  let whole=true
  for(const h of list){
   const key=h.id+JSON.stringify(h.decor);let picture=pictures.get(key)
   if(!picture)try{const t=small.get(h.id);picture=t?await loadPhoto(t):await finished(await shelf.image(h.id),h.decor,512);pictures.set(key,picture)}catch{whole=false;continue}
   out.push({id:key,seat:h.seat,picture})
  }
  for(const key of pictures.keys())if(!out.some(h=>h.id===key))pictures.delete(key)
  return {photos:out,whole}
 }
 const homeFrame=retried(async()=>{
  const card=(await shelf.list()).find(p=>p.home),url=card?(await finished(await shelf.image(card.id),card.decor,640)).toDataURL('image/jpeg',.88):''
  if(!framed&&url){framed=photoFrame('wall');o.room.add(framed.root)}
  framed?.show(url);if(framed)framed.root.userData.filled=!!url
 })
 return {
  view:camera.view,steer:camera.steer,nearby:camera.nearby,framing:camera.framing,set:camera.set,
  hung,version:()=>version,wall:book.wall,album:book.show,counter:book.counter,
  afterFrame(){
   camera.afterFrame()
   const wall=o.ownRoom()?o.frameWall():undefined
   if(!wall){homeFrame.leave();if(framed)framed.root.visible=false;return}
   homeFrame.want(version,performance.now())
   if(framed){const p=photoWallSite(wall.width,wall.depth);framed.root.position.set(p.x,p.y,p.z);framed.root.rotation.y=p.yaw;framed.root.visible=!!framed.root.userData.filled}
  }
 }
}
export type IslandPhotos=ReturnType<typeof islandPhotos>
