// Only the owner opens the admin page: the same personal name and password as
// in the game, checked by the server, then a signed cookie scripts cannot read.
import {createHmac,timingSafeEqual} from 'node:crypto'
import {accountPasswordMatches,validAccountPassword} from '../account-preview-password.js'
import {loginAccount} from '../four-worlds/names.js'
import {fourRpc} from '../four-worlds/store.js'
export const adminAccount='jiwon'
const life=12*3600000,name='__Host-island-admin'
const sign=(key,until)=>createHmac('sha256',key).update(JSON.stringify(['island-admin-v1',process.env.VERCEL_ENV??'test',adminAccount,until])).digest('base64url')
const cookie=(value,seconds)=>`${name}=${value}; Path=/; Max-Age=${seconds}; HttpOnly; Secure; SameSite=Strict`
export const closing=()=>cookie('',0)
export const opening=(key,now=Date.now())=>cookie((now+life)+'.'+sign(key,String(now+life)),life/1000)
export function isAdmin(header,key,now=Date.now()){
 const found=typeof header==='string'&&header.split(';').map(part=>part.trim()).find(part=>part.startsWith(name+'='))
 const m=found&&/^(\d{13})\.([\w-]{43})$/.exec(found.slice(name.length+1))
 return !!m&&!!key&&Number(m[1])>now&&timingSafeEqual(Buffer.from(m[2]),Buffer.from(sign(key,m[1])))
}
export const isOwnerName=login=>typeof login==='string'&&login.length<=64&&loginAccount(login)===adminAccount
// Signing in here does not end the owner's open game.
export async function adminSignIn(key,{login,password},rpc=fourRpc){
 if(!isOwnerName(login)||!validAccountPassword(password))return 401
 const found=await rpc('login',{access_key:key,login_id:adminAccount,world_id:'dkrc'})
 if(found?.blocked)return 429
 return await accountPasswordMatches(password,found?.salt,found?.hash)&&found.account===adminAccount?200:401
}
