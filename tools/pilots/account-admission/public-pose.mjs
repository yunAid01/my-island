// Synthetic five-seat envelope. The actor seat is never supplied by a client.
// Reuse the legacy value validators for *seat-independent* fields only. No
// paired save, inventory, pet ownership, targeted or group action is mapped.
import {readPose,publicPose} from '../../../src/world/pair.ts'
const required=['zone','seed','x','y','z','yaw','wave','action','age']
const optional=['room','avatar','hair','wearing','hat','snack','crop','jump','fall','tool','vehicle','fishing','gear','relic','rail','tubes','dizzy','park','city']
const fields=new Set([...required,...optional])
const own=(v,k)=>Object.hasOwn(v,k)
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&[Object.prototype,null].includes(Object.getPrototypeOf(v))
const subset=(v,keys)=>plain(v)&&Object.keys(v).every(k=>keys.includes(k))

export function readPublicBody(body){
 if(!plain(body)||!required.every(k=>own(body,k))||Object.keys(body).some(k=>!fields.has(k)))return null
 if(body.zone==='home'&&body.seed!==0)return null
 if(body.fishing!==undefined&&!subset(body.fishing,['phase','seconds','distance','level','net','species','insect']))return null
 if(body.snack!==undefined&&!subset(body.snack,['kind','age']))return null
 // Only JSON-safe finite scalar values apart from these two fixed objects.
 for(const [k,v] of Object.entries(body)){
  if(k==='fishing'||k==='snack')continue
  if(!['string','number','boolean'].includes(typeof v)||typeof v==='number'&&!Number.isFinite(v)||typeof v==='string'&&v.length>64)return null
 }
 // Role zero here is only an adapter for existing value validation, NEVER
 // used for auth, pairing, private fields, pet ids or returned identity.
 const validated=readPose({...body,role:0},1)
 if(!validated)return null
 const sanitized=publicPose(validated)
 const result=Object.fromEntries(Object.entries(sanitized).filter(([k,v])=>fields.has(k)&&v!==undefined))
 if(result.fishing)result.fishing=Object.fromEntries(Object.entries(result.fishing).filter(([,v])=>v!==undefined))
 return result
}
