import {plotHome} from './plots.ts'
import {kindOf,tints} from './kinds.ts'
import {letters,pieceSize,validBuild} from './save.js'

export type Piece={code:number,tint:number,x:number,z:number,turn:number}
const step=.04,middle=2048
const write=(n:number)=>letters[n>>6]!+letters[n&63]!
const read=(s:string,i:number)=>letters.indexOf(s[i]!)*64+letters.indexOf(s[i+1]!)
const cell=(v:number)=>Math.max(0,Math.min(4095,Math.round(v/step)+middle))
// World metres in, world metres out; only the save counts from the house, so
// everything travels along if the island is ever moved.
export function encode(role:number,pieces:readonly Piece[]){
 const h=plotHome(role)
 return h?pieces.map(p=>write(p.code*tints.length+p.tint)+write(cell(p.x-h.x))+write(cell(p.z-h.z))+write(((Math.round(p.turn)%360)+360)%360)).join(''):''
}
export function decode(role:number,text:unknown):Piece[]{
 const h=plotHome(role),out:Piece[]=[],slots=new Set<number>()
 if(!h||!validBuild(text))return out
 for(let i=0;i<text.length;i+=pieceSize){
  const id=read(text,i),code=Math.floor(id/tints.length),kind=kindOf(code)
  // A piece from a newer version is left out here, never misread.
  const single=kind?.slot!==undefined||kind?.pet
  if(!kind||single&&slots.has(code))continue
  if(single)slots.add(code)
  out.push({code,tint:id%tints.length,x:h.x+(read(text,i+2)-middle)*step,z:h.z+(read(text,i+4)-middle)*step,turn:read(text,i+6)})
 }
 return out
}
// Exactly where a piece will be after saving and loading.
export function grid(role:number,p:Piece):Piece{
 const h=plotHome(role)!
 return {...p,x:h.x+(cell(p.x-h.x)-middle)*step,z:h.z+(cell(p.z-h.z)-middle)*step,turn:((Math.round(p.turn)%360)+360)%360}
}
