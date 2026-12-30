import {deflateRawSync,inflateRawSync} from 'node:zlib'
import {validProfile} from './profile-state.js'
import {validPost} from '../src/world/mail/post.js'
import {validGifts} from '../src/world/gifts/gift-store.js'
import {validRounds} from '../src/world/presents/present-round.js'
import {validMailStyle} from '../src/world/mail/mail-style.js'
import {worldRow} from './world-storage.js'

const endpoint='https://ohluxikhsosbldkoneft.supabase.co/rest/v1/rpc/island_profile_v1'
const apikey='sb_publishable_MPZSuQqBG-b0b1ogIxfuQA_y-A3NufC'
const revision=n=>Number.isSafeInteger(n)&&n>=0
const seat=(i,seats)=>Number.isInteger(i)&&i>=0&&i<seats
const validSave=(record,slot)=>revision(record?.revision)&&
 (record.revision===0?record.state===null:validProfile(record.state,slot))
export function validLetter({role,to,id,text,time},seats=4){
 return seat(role,seats)&&seat(to,seats)&&role!==to&&typeof id==='string'&&id.startsWith(role+'-')&&
  validPost({letters:[{id:'0'+id.slice(1),text,time}]},0)
}
// Style metadata is a sidecar: old server versions can still parse exactly
// five fields per letter. If an old version removed a letter, discard only
// its now-orphaned style on the next read/write, never the letter itself.
function validateStyles(data){
 const styles=data.letterStyles
 if(styles===undefined)return
 if(!styles||Object.getPrototypeOf(styles)!==Object.prototype||Object.keys(styles).length>40||
  Object.entries(styles).some(([id,style])=>!/^\d-[a-f0-9-]{36}$/.test(id)||!validMailStyle(style)))throw Error('Invalid mail styles')
 const ids=new Set(data.letters.map(l=>l.id))
 for(const id of Object.keys(styles))if(!ids.has(id))delete styles[id]
 if(!Object.keys(styles).length)delete data.letterStyles
}
function validate(data,slot,member=null){
 const {owner,visitor,letters,farm}=data
 if((data.presents!==undefined&&(slot!==0||!validRounds(data.presents)))||(data.gifts!==undefined&&(slot!==0||!validGifts(data.gifts)))||(data.cardRooms!==undefined&&(slot!==0||!Array.isArray(data.cardRooms)||data.cardRooms.length>4))||!validSave(owner,slot)||!validSave(visitor,slot)||visitor.state?.post!==undefined||
  !Array.isArray(letters)||letters.length>40||letters.some(l=>l.role%2!==slot||!validLetter(l)||
   Object.keys(l).length!==5)||new Set(letters.map(l=>l.id)).size!==letters.length||
  (farm!==null&&(slot!==0||!revision(farm?.revision)||!farm.revision||
   !Array.isArray(farm.plots)||farm.plots.length!==4||
   !Array.isArray(farm.receipts)||farm.receipts.length!==(member?4:2)||
   farm.receipts.some(a=>!Array.isArray(a)||a.length!==3||!a.every(revision)))))throw Error('Invalid village row')
 validateStyles(data)
 return data
}

// The existing atomic RPC provides two physical rows. Never expose the container
// over HTTP. Each logical save keeps its own compare-and-swap revision, so a
// delivery or a housemate's save cannot invalidate an unrelated player's session.
export function unpack(slot,row,member=null){
 if(!revision(row.revision))throw Error('Invalid revision')
 if(row.state?.archiveV1!==undefined){
  if(!row.revision||row.state.version!==1||row.state.role!==slot||typeof row.state.archiveV1!=='string')throw Error('Invalid archive')
  const bytes=inflateRawSync(Buffer.from(row.state.archiveV1,'base64'),{maxOutputLength:192*1024})
  return validate(JSON.parse(bytes.toString('utf8')),slot,member)
 }
 return validate({owner:{revision:row.revision,state:row.state},visitor:{revision:0,state:null},letters:[],farm:null},slot,member)
}
export function pack(slot,data,next,member=null){
 validate(data,slot,member)
 if(!data.presents&&!data.gifts&&!data.cardRooms?.length&&!data.farm&&!data.letters.length&&!data.visitor.revision&&data.owner.revision===next)return data.owner.state
 const bytes=Buffer.from(JSON.stringify(data))
 if(bytes.length>192*1024)throw Error('Full row')
 const archiveV1=deflateRawSync(bytes).toString('base64')
 if(archiveV1.length>65400)throw Error('Full row')
 return {version:1,role:slot,archiveV1}
}
async function rpc(key,slot,expected_revision=null,new_state=null){
 const reply=await fetch(endpoint,{
  method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(6000),
  headers:{apikey,'Content-Type':'application/json'},
  body:JSON.stringify({access_key:key,player:slot,expected_revision,new_state})
 })
 if(!reply.ok)throw Error('Storage unavailable')
 return reply.json()
}
export async function withRow(key,slot,apply,member=null){
 const request=(expected=null,state=null)=>member?worldRow(key,member,slot,expected,state):rpc(key,slot,expected,state)
 for(let attempt=0;attempt<5;attempt++){
  const row=await request(),data=unpack(slot,row,member)
  const {write=false,result}=apply(data)
  if(!write)return result
  const saved=await request(row.revision,pack(slot,data,row.revision+1,member))
  if(saved.conflict===true)continue
  if(saved.revision!==row.revision+1)throw Error('Invalid write')
  return result
 }
 throw Error('Concurrent updates')
}
