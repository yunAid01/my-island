import {scrypt,timingSafeEqual,randomBytes} from 'node:crypto'
import {promisify} from 'node:util'
const derive=promisify(scrypt),parameters={N:16384,r:8,p:1,maxmem:32*1024*1024}
const dummySalt=randomBytes(16),dummyHash=randomBytes(64)
export const validAccountPassword=p=>typeof p==='string'&&Buffer.byteLength(p)>=16&&Buffer.byteLength(p)<=128
// Unknown or disabled login takes the same scrypt path and length comparison.
export async function accountPasswordMatches(password,salt,hash){
 if(!validAccountPassword(password))return false
 const record=typeof salt==='string'&&typeof hash==='string'&&/^[0-9a-f]{32}$/.test(salt)&&/^[0-9a-f]{128}$/.test(hash)
 const got=await derive(password,record?Buffer.from(salt,'hex'):dummySalt,64,parameters)
 return timingSafeEqual(got,record?Buffer.from(hash,'hex'):dummyHash)&&record
}
