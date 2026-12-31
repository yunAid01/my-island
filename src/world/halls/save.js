// The save shape of the two halls each player lays out alone: a greenhouse and an
// insect house. Shared by the game and the server. `seeds` and `goods` count what
// is in the bag, `seen` lists plants that have bloomed. `garden` and `bugs` hold
// fourteen letters for each thing set down: kind (2), x (2), z (2), turn (1),
// watered (1) and the second it was set down (6). Kinds are append-only: plants
// from 0, ornaments from 512, donated insects from 1024.
import {letters} from '../build/save.js'
import {insectCount} from '../nature/insect-count.js'
export const plantKinds=45,goodsKinds=16,goodsFrom=512,bugsFrom=1024,bedLimit=80,bedSize=14,middle=2048
export const quarterX=42,quarterZ=34
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype
const counts=(v,most)=>Array.isArray(v)&&v.length<=most&&Object.keys(v).length===v.length&&v.every(n=>Number.isSafeInteger(n)&&n>=0)
export const readNumber=(text,from,size)=>{let n=0;for(let i=from;i<from+size;i++)n=n*64+letters.indexOf(text[i]);return n}
const between=(n,from,count)=>n>=from&&n<from+count
export const isBugKind=n=>between(n,bugsFrom,insectCount)
/** A donated insect is one of a kind, and lives in the insect house only. */
export function validBeds(v,bugs=false){
 if(typeof v!=='string'||v.length%bedSize||v.length>bedLimit*bedSize||!/^[-\w]*$/.test(v))return false
 const shown=new Set()
 for(let i=0;i<v.length;i+=bedSize){
  const kind=readNumber(v,i,2)
  if(isBugKind(kind)){if(!bugs||shown.has(kind))return false;shown.add(kind)}
  else if(!between(kind,0,plantKinds)&&!between(kind,goodsFrom,goodsKinds))return false
  if(Math.abs(readNumber(v,i+2,2)-middle)>quarterX||Math.abs(readNumber(v,i+4,2)-middle)>quarterZ||
   readNumber(v,i+6,1)>7||readNumber(v,i+7,1)>1)return false
 }
 return true
}
/** @param {any} v */
export function validHalls(v){
 return plain(v)&&Object.keys(v).length===5&&counts(v.seeds,plantKinds)&&counts(v.goods,goodsKinds)&&
  counts(v.seen,plantKinds)&&new Set(v.seen).size===v.seen.length&&v.seen.every(n=>n<plantKinds)&&validBeds(v.garden)&&validBeds(v.bugs,true)
}
