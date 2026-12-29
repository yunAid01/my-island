import * as T from 'three'
import type {Card,Suit} from '../../../world/cards/rules/playing-cards.ts'
import {hwatu} from '../../../world/cards/rules/hwatu.ts'
import {cardBack,type Deck} from './card-back.ts'
import {cell,type Art,type Ctx} from './card-paint.ts'
import {drawings,drawingSheet,type Drawing} from './drawing-data.ts'
import {guestArt,guestFace,stallFace,stallKeeper} from './gem-faces.ts'
import {brightArt,hwatuFace,monthPet} from './hwatu-faces.ts'
import {cardPet,petCardArt,type CardPet} from './pet-card-art.ts'
import {crops,isFace,monthFaces,numberFaces,type Face} from './face-crops.ts'
import {courts,trumpFace} from './trump-faces.ts'
export type {Deck} from './card-back.ts'
export {cell} from './card-paint.ts'
export {gemTones} from './gem-faces.ts'

// Every face of a deck is painted into one texture, so a whole table of cards
// shares a material and each card costs a single draw.
const ids:Record<Deck,string[]>={
 boksul:[...(['S','H','D','C'] as const).flatMap(s=>Array.from({length:13},(_,i)=>s+(i+1))),'J0','J14'],
 hwatu:hwatu.map(c=>String(c.id)),
 // Ninety stalls and their visitors need two sheets; b1 to b3 back the packs.
 gem:[...Array.from({length:40},(_,i)=>String(i)),...Array.from({length:10},(_,i)=>'v'+i),'b1'],
 gem2:[...Array.from({length:50},(_,i)=>String(40+i)),'b2','b3']
}
export const faceId=(c:Card)=>c.suit+c.rank
const parse=(id:string):Card=>({suit:id[0] as Suit,rank:Number(id.slice(1))})
// Cell 0 is the back; an unknown or hidden face always resolves to it.
export function faceCell(deck:Deck,id?:string){return id===undefined?0:ids[deck].indexOf(id)+1}
export function cellBounds(n:number){
 const x=n%cell.columns*(cell.w+4)+2,y=Math.floor(n/cell.columns)*(cell.h+4)+2
 return {u0:x/cell.size,u1:(x+cell.w)/cell.size,v0:1-(y+cell.h)/cell.size,v1:1-y/cell.size}
}
const load=(src:string)=>new Promise<HTMLImageElement>((ok,no)=>{const image=new Image();image.onload=()=>ok(image);image.onerror=no;image.src=src})
const inked=(svg:string)=>load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ',svg.includes('data-card-pet="boksul"')?'<svg width="258" height="288" ':'<svg width="258" height="261" ')))
let sheet:Promise<HTMLImageElement>|undefined
export async function drawn(name:Drawing):Promise<HTMLCanvasElement>{
 const image=await(sheet??=load(drawingSheet)),[x,y,w,h]=drawings[name],c=document.createElement('canvas')
 c.width=w;c.height=h;c.getContext('2d')!.drawImage(image,x,y,w,h,0,0,w,h);return c
}
async function close(name:Face){
 const [of,x,y,w,h]=crops[name],whole=await drawn(of),c=document.createElement('canvas')
 c.width=Math.round(whole.width*w);c.height=Math.round(whole.height*h);c.getContext('2d')!.drawImage(whole,-whole.width*x,-whole.height*y);return c
}
const isDrawing=(name:string):name is Drawing=>name in drawings
// Anyone who appears on the cards, on their own.
export const portrait=(who:Drawing|CardPet|Face,rank:number):Promise<Art>=>isFace(who)?close(who):isDrawing(who)?drawn(who):inked(petCardArt(who,rank))
async function face(c:Ctx,deck:Deck,id:string|undefined):Promise<()=>void>{
 if(id===undefined){const art=deck==='gem'||deck==='gem2'?await inked(petCardArt('boksul',1)):await drawn('bigHug');return ()=>cardBack(c,deck,art)}
 if(deck==='boksul'){const card=parse(id),near=numberFaces[id],court=courts[id],art=await(near?close(near):court?drawn(court):inked(cardPet(card)));return ()=>trumpFace(c,card,art,!!near)}
 if(id[0]==='b'){const art=await inked(petCardArt('boksul',1));return ()=>cardBack(c,deck,art,Number(id[1]))}
 if(id[0]==='v'){const n=Number(id.slice(1)),art=await drawn(guestArt(n));return ()=>guestFace(c,n,art)}
 const n=Number(id)
 if(deck!=='hwatu'){const art=await portrait(stallKeeper(n),2+n%7);return ()=>stallFace(c,n,art)}
 const {kind,month}=hwatu[n]!,art=kind==='bright'?await drawn(brightArt[month]!):kind==='animal'?await portrait(monthFaces[month]??monthPet(month),2+month%4):undefined
 return ()=>hwatuFace(c,n,art)
}
const lettering=()=>document.fonts.load('30px Jua','조커월광').catch(()=>[])
// One face on its own, for a tile or a result sheet.
export async function cardPicture(deck:Deck,id?:string){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d')!;canvas.width=cell.w;canvas.height=cell.h
 await lettering();(await face(c,deck,id))();return canvas
}
type Atlas={material:T.MeshStandardMaterial,ready:Promise<void>}
const atlases=new Map<Deck,Atlas>()
export function cardAtlas(deck:Deck):Atlas{
 const old=atlases.get(deck);if(old)return old
 const material=new T.MeshStandardMaterial({color:0xffffff,roughness:.62})
 material.name='cards-'+deck
 let ready=Promise.resolve()
 if(typeof document!=='undefined'){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=cell.size
  const c=canvas.getContext('2d')!;c.fillStyle='#fff6e2';c.fillRect(0,0,cell.size,cell.size)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;material.map=map
  const paint=async(id:string|undefined,n:number)=>{
   const draw=await face(c,deck,id),x=n%cell.columns*(cell.w+4)+2,y=Math.floor(n/cell.columns)*(cell.h+4)+2
   c.save();c.beginPath();c.rect(x-2,y-2,cell.w+4,cell.h+4);c.clip();c.translate(x,y);draw();c.restore()
  }
  // Letters wait for the island's typeface; one upload when the deck is done.
  ready=lettering().then(()=>Promise.all([undefined,...ids[deck]].map(paint))).then(()=>{map.needsUpdate=true})
 }
 const made={material,ready};atlases.set(deck,made);return made
}
