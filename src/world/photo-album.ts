// Pure photo rules. A browser-local album is never evidence of online sharing.
export const PHOTO_LIMIT=12
export const PHOTO_MAX_BYTES=256_000
export type Photo={id:string,takenAt:number,zone:string,note:string,image:string,exhibited:boolean}
export type Album={photos:Photo[],homeFrame:string|null}
export const emptyAlbum=():Album=>({photos:[],homeFrame:null})
const imageOk=(image:unknown):image is string=>typeof image==='string'&&image.length<=PHOTO_MAX_BYTES&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(image)
const text=(value:unknown,max:number)=>typeof value==='string'?value.trim().slice(0,max):''
export const scopeKey=(world:string,seat:number)=>'kkuik.photos.v1.'+encodeURIComponent(world)+'.seat.'+seat
export function loadAlbum(raw:unknown):Album{
 if(!raw||typeof raw!=='object')return emptyAlbum()
 const data=raw as Partial<Album>
 const photos:Photo[]=[]
 for(const item of Array.isArray(data.photos)?data.photos:[]){
  if(!item||typeof item!=='object'||!imageOk(item.image)||!Number.isFinite(item.takenAt)||item.takenAt<=0)continue
  const id=text(item.id,90)
  if(!id||photos.some(p=>p.id===id))continue
  photos.push({id,takenAt:item.takenAt,zone:text(item.zone,40),note:text(item.note,160),image:item.image,exhibited:item.exhibited===true})
  if(photos.length===PHOTO_LIMIT)break
 }
 return {photos,homeFrame:photos.some(p=>p.id===data.homeFrame)?data.homeFrame!:null}
}
export function addPhoto(album:Album,photo:Photo):Album|null{
 if(album.photos.length>=PHOTO_LIMIT||album.photos.some(p=>p.id===photo.id))return null
 const valid=loadAlbum({photos:[photo]}).photos[0]
 return valid?{...album,photos:[valid,...album.photos]}:null
}
export function editPhoto(album:Album,id:string,note:string,exhibited:boolean):Album{
 return {...album,photos:album.photos.map(p=>p.id===id?{...p,note:text(note,160),exhibited}:p)}
}
export function setHomeFrame(album:Album,id:string|null):Album{
 return id===null||album.photos.some(p=>p.id===id)?{...album,homeFrame:id}:album
}
export function removePhoto(album:Album,id:string):Album{
 return {photos:album.photos.filter(p=>p.id!==id),homeFrame:album.homeFrame===id?null:album.homeFrame}
}
// Find a small dry tripod footprint and a clear sight path, without moving the player.
export function photoSite(x:number,z:number,yaw:number,ground:(x:number,z:number)=>number|null){
 for(const turn of [0,.5,-.5,1,-1,1.5,-1.5,Math.PI]){
  const a=yaw+turn,u=x+Math.sin(a)*3.1,v=z+Math.cos(a)*3.1
  const y=ground(u,v)
  if(y===null||!Number.isFinite(y))continue
  const feet=[[0,.45],[.39,-.225],[-.39,-.225]]
  if(feet.some(([dx,dz])=>{const q=ground(u+dx!,v+dz!);return q===null||!Number.isFinite(q)||Math.abs(q-y)>.12}))continue
  let clear=true
  for(let t=.2;t<1;t+=.14){if(ground(x+(u-x)*t,z+(v-z)*t)===null){clear=false;break}}
  if(clear)return {x:u,y,z:v}
 }
 return null
}
export function countdown(deadline:number,now:number):number{
 return Math.max(0,Math.min(3,Math.ceil((deadline-now)/1000)))
}

// Side-wall anchor follows each real room width/depth and does not claim floor.
export function photoWallSite(width:number,depth:number){return {x:-width/2+.18,y:1.05,z:depth/2-2.6,yaw:Math.PI/2}}
