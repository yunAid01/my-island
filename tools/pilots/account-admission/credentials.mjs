import {randomBytes,scrypt,timingSafeEqual} from 'node:crypto'
import {promisify} from 'node:util'
const derive=promisify(scrypt)
const parameters={N:16384,r:8,p:1,maxmem:32*1024*1024}
export const validPassword=p=>typeof p==='string'&&Buffer.byteLength(p)>=16&&Buffer.byteLength(p)<=128
export async function passwordRecord(password,salt=randomBytes(16)){
 if(!validPassword(password)||!Buffer.isBuffer(salt)||salt.length!==16)throw Error('Invalid synthetic credential')
 return {salt:Buffer.from(salt),hash:await derive(password,salt,64,parameters)}
}
export const validRecord=r=>Buffer.isBuffer(r?.salt)&&r.salt.length===16&&Buffer.isBuffer(r.hash)&&r.hash.length===64
export async function passwordMatches(password,record){
 if(!validPassword(password)||!validRecord(record))return false
 const got=await derive(password,record.salt,64,parameters)
 return timingSafeEqual(got,record.hash)
}
