import {buildLimit,pieceSize,validBuild} from './save.js'
// What friends send each other about their islands. The live channel carries at
// most 4096 letters at once, so a long wall travels in parts.
export type IsleMail={kind:'isle-ask',have:string}|{kind:'isle',tag:string,part:number,of:number,text:string}
export const partSize=2800
// Older games drop news in more than four parts and keep the picture they have.
const mostParts=Math.ceil(buildLimit*pieceSize/partSize)
export function tagOf(text:string){
 let h=2166136261
 for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619)
 return (h>>>0).toString(36)+'-'+text.length.toString(36)
}
/** What travels this way: the pieces on an island, or the beds of a greenhouse. */
export type Post={ask:string,send:string,shelf:string,valid:(text:unknown)=>boolean}
export const islePost:Post={ask:'isle-ask',send:'isle',shelf:'kkuik.isle.v1.',valid:validBuild}
export type Sealed=Omit<IsleMail,'kind'>&{kind:string}
export const addressed=(m:IsleMail,post:Post):Sealed=>({...m,kind:m.kind==='isle'?post.send:post.ask})
export function packIsle(text:string):Extract<IsleMail,{kind:'isle'}>[]{
 const of=Math.max(1,Math.ceil(text.length/partSize)),tag=tagOf(text)
 return Array.from({length:of},(_,part)=>({kind:'isle',tag,part,of,text:text.slice(part*partSize,(part+1)*partSize)}))
}
const word=(v:unknown):v is string=>typeof v==='string'&&/^[-\w]{0,24}$/.test(v)
export function readIsle(raw:unknown,post=islePost):IsleMail|undefined{
 if(!raw||typeof raw!=='object')return
 const m=raw as Record<string,unknown>
 if(m.kind===post.ask&&word(m.have))return {kind:'isle-ask',have:m.have}
 const {tag,part,of,text}=m
 if(m.kind!==post.send||!word(tag)||!Number.isInteger(part)||!Number.isInteger(of)||(of as number)<1||(of as number)>mostParts||(part as number)<0||(part as number)>=(of as number)||typeof text!=='string'||text.length>partSize||!/^[-\w]*$/.test(text))return
 return {kind:'isle',tag,part:part as number,of:of as number,text}
}
// Collects the parts of one friend's island; yields it once it is whole.
export function isleInbox(valid=islePost.valid){
 let tag='',parts:(string|undefined)[]=[]
 return (m:Extract<IsleMail,{kind:'isle'}>)=>{
  if(m.tag!==tag||m.of!==parts.length){tag=m.tag;parts=Array.from({length:m.of},()=>undefined)}
  parts[m.part]=m.text
  if(parts.some(p=>p===undefined))return
  const whole=parts.join('')
  return valid(whole)&&tagOf(whole)===tag?whole:undefined
 }
}
