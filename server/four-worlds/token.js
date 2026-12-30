import {createHmac,timingSafeEqual} from 'node:crypto'
import {isFourWorld,fourWorlds} from '../../src/world/accounts/four-worlds.js'
const day=86400000,uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/
const env=()=>process.env.VERCEL_ENV??'test'
const sign=(key,kind,parts)=>createHmac('sha256',key).update(JSON.stringify(['four-worlds-v1',kind,env(),...parts])).digest('base64url')
export const issueFour=(key,{world,account,session},now=Date.now())=>{
 const body=[world,account,session,now+day]
 return 'f1.'+body.join('.')+'.'+sign(key,'session',body.map(String))
}
export function verifyFour(header,key,now=Date.now()){
 const m=typeof header==='string'&&/^Bearer f1\.([a-z]{1,24})\.([a-z]{1,24})\.([0-9a-f-]{36})\.(\d{13})\.([\w-]{43})$/.exec(header)
 if(!m||!isFourWorld(m[1])||!uuid.test(m[3])||Number(m[4])<=now)return null
 const role=fourWorlds[m[1]].members.indexOf(m[2])
 if(role<0||!timingSafeEqual(Buffer.from(m[5]),Buffer.from(sign(key,'session',m.slice(1,5)))))return null
 return {four:true,world:m[1],role,account:m[2],session:m[3]}
}
// Only people who signed in to this world learn its room name.
export const roomTopic=(key,world)=>Buffer.from(sign(key,'room',[world]),'base64url').toString('hex')
