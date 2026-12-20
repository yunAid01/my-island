import {createHmac,timingSafeEqual} from 'node:crypto'

export function saveKey(){
 const production=process.env.VERCEL_ENV==='production'
 const key=production?process.env.ISLAND_SAVE_KEY:process.env.ISLAND_SAVE_PREVIEW_KEY
 if(!production&&key===process.env.ISLAND_SAVE_KEY)return
 if(process.env.ISLAND_PASS?.length>=16&&/^[0-9a-f]{64}$/.test(key??''))return key
}
function sign(key,payload){
 const parts=['profile-v1',process.env.VERCEL_ENV??'test',process.env.ISLAND_PASS,payload]
 return createHmac('sha256',key).update(JSON.stringify(parts)).digest('hex')
}
export function issueProfile(role){
 const key=saveKey()
 if(!key||(role!=='0'&&role!=='1'))return
 const payload=role+'.'+(Date.now()+86400000)
 return payload+'.'+sign(key,payload)
}
export function verifyProfile(header,key){
 if(typeof header!=='string')return null
 const match=/^Bearer ([01])\.(\d{13})\.([0-9a-f]{64})$/.exec(header)
 if(!match||Number(match[2])<=Date.now())return null
 const expected=sign(key,match[1]+'.'+match[2])
 return timingSafeEqual(Buffer.from(match[3]),Buffer.from(expected))?Number(match[1]):null
}
