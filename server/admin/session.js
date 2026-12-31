// Only the owner opens the admin page: the same personal name and password as
// in the game, checked by the server, then a signed cookie scripts cannot read.
import {createHmac,timingSafeEqual} from 'node:crypto'
import {accountPasswordMatches,validAccountPassword} from '../account-preview-password.js'
import {loginAccount} from '../four-worlds/names.js'
import {fourRpc} from '../four-worlds/store.js'
export const adminAccount='jiwon'
const hour=3600000,strict='SameSite=Strict'
const full={name:'__Host-island-admin',purpose:'island-admin-v1',life:12*hour,site:strict}
// Notion shows the page in a frame, where only a cookie kept apart for that one
// site arrives. This one can read; it never passes for the owner's full sign-in.
const view={name:'__Host-island-view',purpose:'island-view-v1',life:30*24*hour,site:'SameSite=None; Partitioned'}
const sign=(kind,key,until)=>createHmac('sha256',key).update(JSON.stringify([kind.purpose,process.env.VERCEL_ENV??'test',adminAccount,until])).digest('base64url')
const cookie=(kind,value,seconds)=>`${kind.name}=${value}; Path=/; Max-Age=${seconds}; HttpOnly; Secure; ${kind.site}`
const open=(kind,key,now)=>cookie(kind,(now+kind.life)+'.'+sign(kind,key,String(now+kind.life)),kind.life/1000)
export const closing=()=>cookie(full,'',0),closingView=()=>cookie(view,'',0)
export const opening=(key,now=Date.now())=>open(full,key,now),openingView=(key,now=Date.now())=>open(view,key,now)
function holds(kind,header,key,now){
 const found=typeof header==='string'&&header.split(';').map(part=>part.trim()).find(part=>part.startsWith(kind.name+'='))
 const m=found&&/^(\d{13})\.([\w-]{43})$/.exec(found.slice(kind.name.length+1))
 return !!m&&!!key&&Number(m[1])>now&&timingSafeEqual(Buffer.from(m[2]),Buffer.from(sign(kind,key,m[1])))
}
export const isAdmin=(header,key,now=Date.now())=>holds(full,header,key,now)
export const isViewer=(header,key,now=Date.now())=>holds(view,header,key,now)
export const isOwnerName=login=>typeof login==='string'&&login.length<=64&&loginAccount(login)===adminAccount
// Signing in here does not end the owner's open game.
export async function adminSignIn(key,{login,password},rpc=fourRpc){
 if(!isOwnerName(login)||!validAccountPassword(password))return 401
 const found=await rpc('login',{access_key:key,login_id:adminAccount,world_id:'dkrc'})
 if(found?.blocked)return 429
 return await accountPasswordMatches(password,found?.salt,found?.hash)&&found.account===adminAccount?200:401
}
