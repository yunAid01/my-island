import type {Decor,Mark,Word} from '../../world/photos/album.js'
// Fingers on the picture: which sticker or word is under them, and how it
// moves, turns and grows. Places are thousandths of the finished picture.
export type Chosen={list:'marks'|'words',at:number}|undefined
export type Size={w:number,h:number,s:number}
type Reach=(item:Mark|Word)=>{x:number,y:number}
const limit=(v:number,a:number,b:number)=>Math.round(Math.max(a,Math.min(b,v)))
/** Word and mark both end in x, y, size, turn. */
const place=(item:Mark|Word)=>item.slice(-4) as [number,number,number,number]
export const itemOf=(d:Decor,c:Chosen)=>c?d[c.list][c.at]:undefined
export function setPlace(item:Mark|Word,x:number,y:number,size:number,turn:number){
 const t=((Math.round(turn)+180)%360+360)%360-180
 item.splice(-4,4,...[limit(x,0,1000),limit(y,0,1000),limit(size,60,700),t] as never[])
}
/** Topmost thing under the finger; words lie above stickers. */
export function pick(d:Decor,x:number,y:number,size:Size,reach:Reach):Chosen{
 for(const list of ['words','marks'] as const)for(let at=d[list].length-1;at>=0;at--){
  const item=d[list][at]!,[ix,iy,,turn]=place(item),r=reach(item),a=-turn*Math.PI/180
  const dx=(x-ix)/1000*size.w,dy=(y-iy)/1000*size.h,u=dx*Math.cos(a)-dy*Math.sin(a),v=dx*Math.sin(a)+dy*Math.cos(a)
  if(Math.abs(u)<=r.x+6&&Math.abs(v)<=r.y+6)return {list,at}
 }
}
/** The round handle at the lower right corner of what is chosen, in pixels. */
export function handle(item:Mark|Word,size:Size,reach:Reach){
 const [x,y,,turn]=place(item),r=reach(item),a=turn*Math.PI/180
 return {x:x/1000*size.w+r.x*Math.cos(a)-r.y*Math.sin(a),y:y/1000*size.h+r.x*Math.sin(a)+r.y*Math.cos(a)}
}
/** Dragging the handle from one spot to another turns and scales round the middle. */
export function twist(item:Mark|Word,from:{x:number,y:number},to:{x:number,y:number},start:readonly [number,number,number,number],size:Size){
 const [x,y,s,turn]=start,cx=x/1000*size.w,cy=y/1000*size.h
 const grow=Math.hypot(to.x-cx,to.y-cy)/Math.max(8,Math.hypot(from.x-cx,from.y-cy))
 const by=(Math.atan2(to.y-cy,to.x-cx)-Math.atan2(from.y-cy,from.x-cx))*180/Math.PI
 setPlace(item,x,y,s*grow,turn+by)
}
export const placeOf=place
