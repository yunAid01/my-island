// The rules of the photo album, shared by the page and the server. A photo is
// one JPEG that never changes; frames, stickers, lines and words are kept as
// numbers beside it, so a finished picture can always be opened and redone.
// A world made for two shares the same studio wall, so each of them has more of it.
// The same numbers stand in tools/photos/schema.sql.
export const wallMax=50
export const photoLimits=people=>people===2?{album:50,wall:25}:{album:24,wall:10}
export const imageMax=220_000,thumbMax=32_000
export const frames=Object.freeze(['none','polaroid','film','blossom','lace','wood','sea','night'])
export const filters=Object.freeze(['none','warm','cool','old','grey','blossom','sunset'])
export const stickers=Object.freeze(['boksul','sleepy','kkuik','heart','star','sparkle','blossom','clover','ribbon','crown','sun','moon','cloud','balloon','fish','paw','bubble','cake'])
export const inks=Object.freeze(['#ffffff','#5a3f30','#e8574f','#f59a3c','#f7cf4b','#5fae55','#3a7fc4','#a56bd0','#f48fb1'])
export const penWidths=Object.freeze([6,13,26])
export const markLimit=40,lineLimit=60,pointLimit=1600,wordLimit=6,wordLength=20
export const emptyDecor=()=>({frame:0,filter:0,marks:[],lines:[],words:[]})
const whole=(n,least,most)=>Number.isInteger(n)&&n>=least&&n<=most
// Places run from 0 to 1000 across and down the finished picture.
const spot=([x,y,size,turn])=>whole(x,0,1000)&&whole(y,0,1000)&&whole(size,20,700)&&whole(turn,-180,180)
const plain=value=>!!value&&typeof value==='object'&&Object.getPrototypeOf(value)===Object.prototype
const only=(value,...keys)=>plain(value)&&Object.keys(value).length===keys.length&&keys.every(k=>Object.hasOwn(value,k))
export const cleanWord=text=>String(text).replace(/[\u0000-\u001f\u007f\u2028\u2029]/g,' ').trim().slice(0,wordLength)
export function validDecor(d){
 if(!only(d,'frame','filter','marks','lines','words')||!whole(d.frame,0,frames.length-1)||!whole(d.filter,0,filters.length-1))return false
 if(![d.marks,d.lines,d.words].every(Array.isArray)||d.marks.length>markLimit||d.lines.length>lineLimit||d.words.length>wordLimit)return false
 let points=0
 return d.marks.every(m=>Array.isArray(m)&&m.length===5&&whole(m[0],0,stickers.length-1)&&spot(m.slice(1)))&&
  d.lines.every(l=>Array.isArray(l)&&l.length===3&&whole(l[0],0,inks.length-1)&&whole(l[1],0,penWidths.length-1)&&Array.isArray(l[2])&&
   l[2].length>1&&l[2].length%2===0&&(points+=l[2].length/2)<=pointLimit&&l[2].every(n=>whole(n,0,1000)))&&
  d.words.every(w=>Array.isArray(w)&&w.length===6&&typeof w[0]==='string'&&w[0]!==''&&w[0]===cleanWord(w[0])&&whole(w[1],0,inks.length-1)&&spot(w.slice(2)))
}
export const validId=id=>typeof id==='string'&&/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id)
// Base64 of a JPEG, without the data: prefix.
export const validImage=(image,most=imageMax)=>typeof image==='string'&&image.length>=100&&image.length<=most&&image.startsWith('/9j/')&&/^[A-Za-z0-9+/]+={0,2}$/.test(image)
const validPlace=place=>typeof place==='string'&&/^[a-z]{1,16}$/.test(place)
const validTime=t=>Number.isSafeInteger(t)&&t>1.7e12&&t<1e13
export const photoOps=Object.freeze(['list','wall','thumbs','image','add','edit','hang','home','remove'])
// Everything a page may ask for. Whose album it is comes from the sign-in, never from here.
export function validPhotoRequest(b){
 switch(b?.op){
  case 'list':case 'wall':return only(b,'op')
  case 'thumbs':return only(b,'op','ids')&&Array.isArray(b.ids)&&b.ids.length>0&&b.ids.length<=wallMax&&b.ids.every(validId)
  case 'image':return only(b,'op','id')&&validId(b.id)
  case 'add':return only(b,'op','id','taken','place','image','thumb')&&validId(b.id)&&validTime(b.taken)&&validPlace(b.place)&&validImage(b.image)&&validImage(b.thumb,thumbMax)
  case 'edit':return only(b,'op','id','decor','thumb')&&validId(b.id)&&validDecor(b.decor)&&validImage(b.thumb,thumbMax)
  case 'hang':case 'home':return only(b,'op','id','on')&&validId(b.id)&&typeof b.on==='boolean'
  case 'remove':return only(b,'op','id')&&validId(b.id)
  default:return false
 }
}
// The same bookkeeping for photos kept on this device. Returns why it was refused.
export function applyPhoto(list,b,people){
 const most=photoLimits(people)
 if(!validPhotoRequest(b))return 'invalid'
 if(b.op==='add'){
  if(list.some(p=>p.id===b.id))return ''
  if(list.length>=most.album)return 'full'
  const {id,taken,place,image,thumb}=b
  list.unshift({id,taken,place,image,thumb,decor:emptyDecor(),hung:false,home:false});return ''
 }
 const at=list.findIndex(p=>p.id===b.id),photo=list[at]
 if(!photo)return 'missing'
 if(b.op==='edit')Object.assign(photo,{decor:b.decor,thumb:b.thumb})
 if(b.op==='hang'){
  if(b.on&&!photo.hung&&list.filter(p=>p.hung).length>=most.wall)return 'wall'
  photo.hung=b.on
 }
 if(b.op==='home')for(const p of list)p.home=b.on&&p===photo
 if(b.op==='remove')list.splice(at,1)
 return ''
}
