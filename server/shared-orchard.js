// The twelve places of the orchard on 꾸익섬, tended by the whole world. Seeds,
// fruit, sales and wood are counted for each seat behind its farm counters and
// paid out in the member's own save.
export const groveSize=12
// Minutes until a picked tree bears again; the order of `fruitTrees`.
export const fruitMinutes=[3,4,5,5,6,4,4,5]
const kinds=fruitMinutes.length,hour=3600000,from=8
export const groveCounts=from+kinds*3+1
const integer=(n,min,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max
const fields=['kind','ready','grown','felled']
const only=(v,keys)=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const tree=t=>t===null||only(t,fields)&&integer(t.kind,0,kinds-1)&&integer(t.grown,0)&&integer(t.ready,t.grown)&&typeof t.felled==='boolean'
export const validGrove=v=>Array.isArray(v)&&v.length===groveSize&&v.every(tree)
export function validTreeWork(c){
 if(c.op==='move')return only(c,['op','wide','trees'])&&validGrove(c.trees)
 return c.op==='tree'&&only(c,['op','wide','act','index','kind','expected'])&&['plant','store','pick','chop'].includes(c.act)&&
  integer(c.index,0,groveSize-1)&&integer(c.kind,0,kinds-1)&&tree(c.expected)
}
/** Changes `farm` and says whether it did. */
export function workGrove(farm,seat,c,now){
 if(c.op==='move'){
  // A member's own trees from before go to the places still empty, once. Asked
  // again after a lost answer, it says the same.
  if(farm.moved?.[seat])return false
  const taken=c.trees.flatMap((t,i)=>t&&!farm.trees[i]?[i]:[])
  if(!taken.length)return false
  for(const i of taken){
   const t=c.trees[i],grown=Math.min(t.grown,now+hour)
   farm.trees[i]={...t,grown,ready:Math.max(grown,Math.min(t.ready,now+hour))}
  }
  farm.moved={...farm.moved,[seat]:taken}
  return true
 }
 const was=farm.trees[c.index],count=farm.receipts[seat]
 if(!was!==!c.expected||was&&fields.some(k=>was[k]!==c.expected[k]))return false
 if(c.act==='plant'){
  if(was)return false
  const grown=now+fruitMinutes[c.kind]*60000
  farm.trees[c.index]={kind:c.kind,grown,ready:grown,felled:false};count[from+c.kind]++
  return true
 }
 if(!was)return false
 if(c.act==='chop'){
  if(was.grown>now)return false
  farm.trees[c.index]={...was,grown:now+hour,ready:now+hour,felled:true};count[groveCounts-1]++
  return true
 }
 if(was.ready>now)return false
 farm.trees[c.index]={...was,ready:now+fruitMinutes[was.kind]*60000}
 count[from+kinds*(c.act==='store'?1:2)+was.kind]++
 return true
}
