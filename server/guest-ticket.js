import {createHmac,timingSafeEqual} from 'node:crypto'
import {saveKey,verifyProfile} from './profile-token.js'

// Keep the visitor password, preview host permission, account and room in
// independent HMAC contexts. Only the visitor password is shared with guests.
function sign(key,context,payload){
 const parts=[context,process.env.VERCEL_ENV??'test',process.env.ISLAND_PASS,payload]
 return createHmac('sha256',key).update(JSON.stringify(parts)).digest('base64url')
}
function previewKey(){
 if(process.env.VERCEL_ENV!=='production'&&process.env.ISLAND_PASS?.length>=16)return process.env.ISLAND_PASS
}
export function guestPassword(){
 const configured=process.env.ISLAND_GUEST_PASS
 if(configured)return configured!==process.env.ISLAND_PASS?configured:undefined
 const key=saveKey()??previewKey()
 if(key)return sign(key,'island-guest-password-v1','roles-2-and-3').slice(0,24)
}

// Preview hosts without account storage get invite permission only.
export function issueHost(role){
 const key=previewKey()
 if(!key||saveKey()||(role!=='0'&&role!=='1'))return
 const payload=role+'.'+(Date.now()+86400000)
 return payload+'.'+sign(key,'preview-host-v1',payload)
}
function previewHost(header,key){
 if(typeof header!=='string')return false
 const match=/^Bearer ([01])\.(\d{13})\.([a-zA-Z0-9_-]{43})$/.exec(header)
 if(!match||Number(match[2])<=Date.now())return false
 const expected=sign(key,'preview-host-v1',match[1]+'.'+match[2])
 return timingSafeEqual(Buffer.from(match[3]),Buffer.from(expected))
}
export function invite(header){
 const account=saveKey(),key=account??previewKey()
 if(!key)return {status:503}
 const permitted=account?verifyProfile(header,account)!==null:previewHost(header,key)
 if(!permitted)return {status:401}
 const code=guestPassword()
 return code?{status:200,data:{code}}:{status:503}
}

// Seat-bound storage access is deliberately independent of owner invitations.
function visitorSignature(key,payload){
 return sign(key,'village-seat-v1',JSON.stringify([guestPassword(),payload]))
}
export function issueVisitor(role){
 const key=saveKey()
 if(!key||!guestPassword()||(role!=='2'&&role!=='3'))return
 const payload=role+'.'+(Date.now()+86400000)
 return payload+'.'+visitorSignature(key,payload)
}
export function verifyVisitor(header,key){
 if(typeof header!=='string')return null
 const match=/^Bearer ([23])\.(\d{13})\.([a-zA-Z0-9_-]{43})$/.exec(header)
 if(!match||Number(match[2])<=Date.now()||!guestPassword())return null
 const signature=visitorSignature(key,match[1]+'.'+match[2])
 return timingSafeEqual(Buffer.from(match[3]),Buffer.from(signature))?Number(match[1]):null
}
