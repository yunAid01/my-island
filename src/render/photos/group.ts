import type {HungPhoto} from '../../world/photos/album.js'
import {hangers} from '../../world/photos/leaf.ts'
import type {PhotoShelf} from '../../app/photos/store.ts'
import {finished,loadPhoto} from './compose.ts'
import {button,el} from './look.ts'

// What the people of this world have hung in the studio, all together or one person's alone.
export function groupGrid(o:{shelf:PhotoShelf,wall:readonly HungPhoto[],seat:number|undefined,name:(seat:number)=>string,day:(t:number)=>string,pick:(seat:number|undefined)=>void,look:(id:string)=>void,current:()=>boolean}){
 const people=hangers(o.wall),shown=o.wall.filter(h=>o.seat===undefined||h.seat===o.seat)
 const chip=(text:string,seat:number|undefined)=>{const b=button(text,()=>o.pick(seat));b.ariaPressed=String(o.seat===seat);return b}
 const row=people.length>1?[el('div',{className:'pbPeople'},chip('모두',undefined),...people.map(s=>chip(o.name(s),s)))]:[]
 const cells=shown.map(h=>{
  const frame=el('span',{className:'pbPic'}),b=button(o.name(h.seat)+' · '+o.day(h.taken),()=>o.look(h.id));b.prepend(frame);b.dataset.photo=h.id
  return {h,frame,b}
 })
 const list=el('div',{className:'pbGrid'},...cells.map(c=>c.b))
 if(!shown.length)list.append(el('p',{className:'pbEmpty'},'아직 걸린 사진이 없어.',el('br'),'내 사진첩에서 사진을 골라 사진관에 걸면 여기에 모여!'))
 void (async()=>{
  const small=await o.shelf.thumbs(o.wall).catch(()=>new Map<string,string>())
  for(const {h,frame} of cells){
   if(!o.current())return
   try{const t=small.get(h.id);frame.append(t?await loadPhoto(t):await finished(await o.shelf.image(h.id),h.decor,320))}catch{frame.textContent='사진을 못 가져왔어'}
  }
 })()
 return [...row,list]
}
