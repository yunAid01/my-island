// Everything the far islands remember about a player is one flat list of counts,
// such as `fish.carp`: 3 or `done.roll-call`: 20817. Shared by browser and server.
export const logLimit=420
const key=/^[a-z]{1,8}(?:\.[a-z0-9-]{1,24}){1,2}$/
export function validIsles(v){
 if(v===null||typeof v!=='object'||Array.isArray(v)||Object.getPrototypeOf(v)!==Object.prototype)return false
 const all=Object.entries(v)
 return all.length<=logLimit&&all.every(([k,n])=>key.test(k)&&Number.isSafeInteger(n)&&n>0&&n<=1e9)
}
