import {pack,unpack} from './village-rows.js'
import {validProfile} from './profile-state.js'
import {barrelKinds,barrelId,readBarrel,fits,barrelLimit,stackLimit} from '../src/world/gifts/gift-store.js'
const natural=n=>Number.isSafeInteger(n)&&n>=0
const plain=v=>v&&Object.getPrototypeOf(v)===Object.prototype
const id=v=>typeof v==='string'&&/^[a-z0-9-]{16,64}$/.test(v)
const spot=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isInteger)&&Math.abs(v[0])<=150&&Math.abs(v[1])<=150&&v[2]>=0&&v[2]<4
export const emptyGiftLedger=()=>({entries:[],receipts:[null,null,null,null]})
export function validGiftRequest(c){
 if(!plain(c))return false
 if(c.op==='read')return Object.keys(c).length===1
 if(!id(c.id)||!natural(c.revision)||!natural(c.profileRevision))return false
 if(c.op==='put')return Object.keys(c).length===7&&fits(readBarrel(c.barrel)?.kind,c.good)&&natural(c.n)&&c.n>0&&c.n<=stackLimit
 return c.op==='take'&&Object.keys(c).length===6&&natural(c.from)&&c.from<4&&natural(c.seq)&&c.seq>0
}
function inventory(s,good,n,best){
 const [shelf,key]=good.split(':'),i=Number(key),home=s.home
 if(shelf==='fish'){
  const old=Object.hasOwn(s.fish,key)?s.fish[key]:null,count=(old?.count??0)+n
  if(!natural(count)||!old&&(!best||n<0))return false
  s.fish[key]={...old,count,total:Math.max(old?.total??0,count+Number(!!old?.donated)),best:old?.best??best}
  return true
 }
 if(shelf==='fruit')home.fruit??=[0,0,0]
 else if(shelf==='field')home.forage??={flower:0,mushroom:0,picked:{},timber:Array(8).fill(0)}
 const array=shelf==='fruit'?home.fruit:shelf==='crop'?home.stock:home.forage
 const at=shelf==='field'?['flower','mushroom'][i]:i
 const count=(array[at]??0)+n;if(!natural(count))return false
 array[at]=count;return true
}
const records=rows=>rows.flatMap((row,slot)=>{const v=unpack(slot,row);return [v.owner,v.visitor]} )
function positions(people){
 const out={}
 for(const [role,person] of people.entries())for(const [kind,...at] of person.state?.home.decor??[])
  if(barrelKinds.includes(kind)&&spot(at))out[barrelId(role,kind)]=at
 return out
}
export async function giftPreview(identity,command,storage){
 const role=identity?.player
 if(identity?.member||!natural(role)||role>3||!validGiftRequest(command))throw Error('invalid gift request')
 const snapshot=await storage.read(),rev=snapshot.revision,ledger=snapshot.state??emptyGiftLedger(),rows=snapshot.rows
 if(!natural(rev)||!Array.isArray(rows)||rows.length!==2||!Array.isArray(ledger.entries)||ledger.entries.length>128||!Array.isArray(ledger.receipts)||ledger.receipts.length!==4)throw Error('invalid stored gifts')
 // Physical rows are [owner0,guest2] and [owner1,guest3].
 const raw=records(rows),people=[raw[0],raw[2],raw[1],raw[3]],actor=people[role],slot=role%2
 const placed=positions(people),visible={...placed}
 for(const e of ledger.entries)visible[e.barrel]??=e.at
 const view=()=>({revision:rev,profileRevision:actor.revision,spots:visible,waiting:ledger.entries.map(({at,best,...e})=>e),now:snapshot.now})
 if(command.op==='read')return {changed:false,...view()}
 const last=ledger.receipts[role]
 if(last?.id===command.id)return {changed:false,replay:true,...view()}
 if(!actor.state||command.revision!==rev||command.profileRevision!==actor.revision)return {changed:false,refused:'conflict',...view()}
 let entry,refused
 if(command.op==='put'){
  const {barrel,good,n}=command,at=placed[barrel]
  if(!at)refused='gone'
  else if(ledger.entries.filter(e=>e.barrel===barrel).length>=barrelLimit)refused='full'
  else if(!near(actor.state.spot,at)||!inventory(actor.state,good,-n))refused='unavailable'
  else{entry={barrel,good,n,from:role,seq:rev+1,time:snapshot.now,at,best:good.startsWith('fish:')?actor.state.fish[good.slice(5)].best:0};ledger.entries.push(entry)}
 }else{
  const at=ledger.entries.findIndex(e=>e.from===command.from&&e.seq===command.seq)
  entry=ledger.entries[at]
  if(!entry)refused='taken'
  else if(!near(actor.state.spot,visible[entry.barrel])||!inventory(actor.state,entry.good,entry.n,entry.best))refused='unavailable'
  else ledger.entries.splice(at,1)
 }
 if(refused)return {changed:false,refused,...view()}
 if(!validProfile(actor.state,slot))throw Error('invalid post-transfer inventory')
 actor.revision++
 ledger.receipts[role]={id:command.id,revision:rev+1}
 const archive=unpack(slot,rows[slot]);if(role<2)archive.owner=actor;else archive.visitor=actor
 const state=pack(slot,archive,rows[slot].revision+1)
 const result=await storage.write({expectedGift:rev,expectedRows:rows.map(r=>r.revision),slot,newGift:ledger,newProfile:state})
 if(result.conflict){const fresh=await giftPreview(identity,{op:'read'},storage);return {...fresh,refused:'conflict'}}
 if(!result.ok)throw Error('gift write incomplete')
 return {changed:true,...view(),revision:rev+1,home:actor.state.home,fish:actor.state.fish}
}
function near(p,at){return p?.zone==='home'&&p.seed===0&&at&&Math.hypot(p.x-at[0],p.z-at[1])<2.25}
