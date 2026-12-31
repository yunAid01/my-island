import {isleBaits} from '../catalog/bait-fish.js'
const known=new Set(isleBaits.map(b=>b.id))
const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype
/** `home.isleBait`: how many of each bait are left, and which of them are in use. */
export function validIsleBait(v){
 return plain(v)&&Object.keys(v).length===2&&plain(v.stock)&&Array.isArray(v.on)&&
  Object.entries(v.stock).every(([id,n])=>known.has(id)&&Number.isSafeInteger(n)&&n>0)&&
  Object.keys(v.on).length===v.on.length&&new Set(v.on).size===v.on.length&&v.on.every(id=>typeof id==='string'&&Object.hasOwn(v.stock,id))
}
