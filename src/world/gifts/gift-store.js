// Stable shared container kinds and inventory shelf IDs.
export const barrelKinds=['fishtub','fruitcrate','cropbarrel','fieldbasket']
export const barrelLimit=8,stackLimit=99
const seats=4
const count=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max
const seat=n=>count(n,seats-1)
// A good is named by its shelf and its place in the catalogue: 'crop:2'.
const shelves={fishtub:/^fish:[^:\p{C}]{1,40}$/u,fruitcrate:/^fruit:[0-2]$/,cropbarrel:/^crop:[0-3]$/,fieldbasket:/^field:[01]$/}
export const fits=(kind,good)=>typeof good==='string'&&barrelKinds.includes(kind)&&shelves[kind].test(good)
export const barrelId=(owner,kind)=>owner+'-'+kind
export function readBarrel(id){
 const at=typeof id==='string'?id.indexOf('-'):-1,owner=Number(id?.slice?.(0,at)),kind=id?.slice?.(at+1)
 return at===1&&String(owner)===id[0]&&seat(owner)&&barrelKinds.includes(kind)?{owner,kind}:null
}
