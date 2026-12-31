import {gameIdentity} from '../server/world-access.js'
import {withRow} from '../server/village-rows.js'
import {worldPart,failed} from '../server/four-worlds/requests.js'
import {seatsOf} from '../src/world/accounts/four-worlds.js'
import {saveKey} from '../server/profile-token.js'
import {legacyGardenAllowed} from '../server/legacy-garden-drain.js'
import {soil,validWide,wideFarm} from '../server/shared-farm.js'

const endpoint='https://ohluxikhsosbldkoneft.supabase.co/rest/v1/rpc/island_garden_v1'
const apikey='sb_publishable_MPZSuQqBG-b0b1ogIxfuQA_y-A3NufC'
const limit=4096
const integer=(n,min,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max
const fields=(v,...keys)=>!!v&&typeof v==='object'&&!Array.isArray(v)&&
 Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const plot=p=>soil(p,2)
const gardenPlots=plots=>Array.isArray(plots)&&plots.length===4&&plots.every(plot)
function valid(command){
 if(command?.op==='read')return fields(command,'op')
 if(command?.op==='seed')return fields(command,'op','plots')&&gardenPlots(command.plots)
 return fields(command,'op','index','crop','expected')&&
  ['dig','plant','water','harvest'].includes(command.op)&&integer(command.index,0,3)&&
  integer(command.crop,0,2)&&plot(command.expected)
}
export default async function garden(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Type','application/json; charset=utf-8')
 if(req.method!=='POST')return res.status(405).end()
 const key=saveKey()
 if(!key)return res.status(503).end()
 const identity=gameIdentity(req.headers?.authorization,key)
 if(!identity)return res.status(401).end()
 const {player,member}=identity
 if(Number(req.headers['content-length'])>limit)return res.status(413).end()
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']??''))return res.status(415).end()
 let command
 try{
  const raw=req.body
  if(Buffer.byteLength(typeof raw==='string'?raw:JSON.stringify(raw))>limit)return res.status(413).end()
  command=typeof raw==='string'?JSON.parse(raw):raw
 }catch{return res.status(400).end()}
 const wide=!!member?.four&&validWide(command)
 if(!wide&&!valid(command))return res.status(400).end()
 if(member?.four){
  // The map is only needed, and only loaded, for a new bed on the lawn.
  const fits=wide&&command.op==='dig'&&command.at?(await import('../server/common-farm-runtime.js')).worldLawnFits(member.world):undefined
  try{return res.status(200).end(JSON.stringify(await worldPart(key,member,'farm',{},data=>(wide?wideFarm:visitorFarm)(data,player,command,seatsOf(member.world),fits))))}
  catch(error){return failed(res,error)}
 }
 const drain=process.env.ISLAND_COMMON_FARM_PILOT==='1'&&process.env.ISLAND_FIXED_FARM_PILOT==='1'?process.env.ISLAND_FIXED_GARDEN_DRAIN:undefined
 if(!legacyGardenAllowed(process.env.VERCEL_ENV,drain,member,command.op))return res.status(409).end()
 try{
  if(member||player>=2){
   const row=await withRow(key,0,data=>visitorFarm(data,member?player:player-2,command,member?4:2),member)
   return res.status(200).end(JSON.stringify(row))
  }
  const reply=await fetch(endpoint,{
   method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(6000),
   headers:{apikey,'Content-Type':'application/json'},
   body:JSON.stringify({access_key:key,player,command})
  })
  if(!reply.ok)return res.status(503).end()
  const {revision,now,plots,changed,receipts}=await reply.json()
  if(!Array.isArray(receipts)||receipts.length!==3||!receipts.every(n=>integer(n,0))||
   !integer(revision,0)||!integer(now,1)||typeof changed!=='boolean'||
   (revision===0?plots!==null||changed:!gardenPlots(plots))||
   (command.op==='read'&&changed))return res.status(503).end()
  return res.status(200).end(JSON.stringify({revision,now,plots,changed,receipts}))
 }catch{return res.status(503).end()}
}

// Same four beds, ripening delays and durable harvest counters as island_garden_v1,
// with a separate pair of receipts for the two additional residents.
function visitorFarm(data,seat,{op,plots,index,crop,expected},capacity=2){
 let changed=false
 const now=Date.now()
 if(op==='seed'&&!data.farm){
  data.farm={plots,receipts:Array.from({length:capacity},()=>[0,0,0]),revision:1}
  changed=true
 }
 const farm=data.farm
 if(farm&&!gardenPlots(farm.plots?.slice(0,4)))throw Error('Invalid farm')
 const bed=farm?.plots[index]
 if(bed&&expected&&['dug','crop','watered'].every(k=>expected[k]===bed[k])){
  if(op==='dig'&&!bed.dug&&bed.crop===-1){bed.dug=true;changed=true}
  if(op==='plant'&&bed.dug&&bed.crop===-1){bed.crop=crop;changed=true}
  if(op==='water'&&bed.crop>=0&&bed.watered===-1){bed.watered=now+900;changed=true}
  if(op==='harvest'&&bed.watered>=0&&now-bed.watered>=[45000,75000,120000][bed.crop]){
   farm.receipts[seat][bed.crop]++
   farm.plots[index]={dug:false,crop:-1,watered:-1}
   changed=true
  }
  if(changed)farm.revision++
 }
 return {write:changed,result:{changed,now,revision:farm?.revision??0,plots:farm?.plots.slice(0,4)??null,receipts:farm?.receipts[seat].slice(0,3)??[0,0,0]}}
}
