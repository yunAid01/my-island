import {createHmac,timingSafeEqual} from 'node:crypto'
export const accountWorldCapacity=Object.freeze({dkrc:5,janghowon:4,healing:4,boksul:2})
export const accountUuid=id=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)
export const validAccountSeat=(world,role)=>Object.hasOwn(accountWorldCapacity,world)&&Number.isInteger(role)&&role>=0&&role<accountWorldCapacity[world]
const valid=(p,now)=>p&&Object.keys(p).length===6&&accountUuid(p.accountId)&&accountUuid(p.nonce)&&validAccountSeat(p.worldId,p.role)&&
 Number.isSafeInteger(p.expires)&&p.expires>now&&p.expires<=now+15*60_000&&Number.isSafeInteger(p.generation)&&p.generation>0
const configured=c=>c?.mode==='preview'&&typeof c.origin==='string'&&/^[0-9a-f]{64}$/.test(c.signingKey??'')&&process.env.VERCEL_ENV!=='production'
const signature=(c,payload)=>createHmac('sha256',Buffer.from(c.signingKey,'hex')).update(JSON.stringify(['account-preview-v1',c.origin,payload])).digest('base64url')
export function issueAccountPreview(config,member,now=Date.now()){
 if(!configured(config)||(!Number.isSafeInteger(now)||now<0)||!valid(member,now))return null
 const payload=Buffer.from(JSON.stringify(member)).toString('base64url')
 return 'aw1.'+payload+'.'+signature(config,payload)
}
export function verifyAccountPreview(header,config,now=Date.now()){
 if(!configured(config)||(!Number.isSafeInteger(now)||now<0)||typeof header!=='string'||header.length>600)return null
 const match=/^Bearer aw1\.([\w-]+)\.([\w-]{43})$/.exec(header)
 if(!match||!timingSafeEqual(Buffer.from(match[2]),Buffer.from(signature(config,match[1]))))return null
 let member
 try{member=JSON.parse(Buffer.from(match[1],'base64url').toString('utf8'))}catch{return null}
 return valid(member,now)?member:null
}
