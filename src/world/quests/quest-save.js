// Shared exact v1 wire validation for local migration and the profile endpoint.
const natural=n=>Number.isSafeInteger(n)&&n>=0
export const questSender=n=>natural(n)&&n<=83&&(n===4||n%10<4)
export const questTimestamp=n=>natural(n)&&natural(n+3600000)
export function questRecipient(kind,topic){return kind===0&&topic>=3?topic-3:undefined}
export function validQuestTopic(kind,topic,from){
 if(!natural(kind)||!natural(topic))return false
 if(kind===0){
  if(topic<3)return true
  const to=questRecipient(kind,topic)
  return questSender(to)&&to!==from&&Math.floor(to/10)===Math.floor(from/10)
 }
 return kind===1||kind===2?topic<=7:kind===3||kind===5||kind===6?topic<=2:kind===4?topic<=8:false
}
export function validQuests(raw){
 if(!Array.isArray(raw)||raw.length>37||Object.keys(raw).length!==raw.length)return false
 const seen=new Set()
 for(const item of raw){
  if(!item||typeof item!=='object'||Object.getPrototypeOf(item)!==Object.prototype||
    Object.keys(item).length!==6||!['from','accepted','kind','topic','base','done'].every(k=>Object.hasOwn(item,k)))return false
  const {from,accepted,kind,topic,base,done}=item
  if(!questSender(from)||seen.has(from)||!questTimestamp(accepted)||!validQuestTopic(kind,topic,from)||!natural(base)||typeof done!=='boolean')return false
  seen.add(from)
 }
 return true
}
