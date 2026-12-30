// Shared by the browser and the Node profile endpoint. Only this exact subset
// of an authenticated player's save may be shown to their partner.
const fields=(v,keys)=>!!v&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype&&
 Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const natural=n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000
const clean=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.length<=max&&
 !/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069\ud800-\udfff]/u.test(v)

export function validPost(p,role){
 if((role!==0&&role!==1)||!fields(p,['letters']))return false
 const ids=new Set(),list=p.letters
 return Array.isArray(list)&&list.length<=20&&Object.keys(list).length===list.length&&list.every(e=>{
  if(!fields(e,['id','text','time'])||typeof e.id!=='string'||!e.id.startsWith(role+'-')||
   !/^[01]-[a-f0-9-]{36}$/.test(e.id)||ids.has(e.id))return false
  ids.add(e.id)
  return natural(e.time)&&clean(e.text,160)
 })
}
