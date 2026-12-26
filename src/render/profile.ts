import type {Journey} from '../world/lanterns.ts'
import {validJourney} from '../world/lantern-save.js'
import {islandStorage,storageKey,guestStorage,selectedWorld} from './island-storage.ts'
import {validPost,type Post} from '../world/post.js'
import {validDaily,type Daily} from '../world/daily.ts'
import {validQuests,type Quests} from '../world/hourly-quests.ts'
import {validWardrobe,type Wardrobe} from '../world/player-clothes.ts'
import {validRetreats} from '../world/retreat.ts'
import type {Retreats} from './retreat-store.ts'
import {validYard,type Yard} from '../world/yard.ts'
import {validOutfits,type PetOutfits} from '../world/pet-looks.ts'
import {isBoksulLook,type BoksulLook} from '../world/boksul.ts'
import {lookCounts,residents} from '../world/neighbors.ts'
import {settlement,type Settlement} from '../world/settlement.ts'
import {restore,type Journal} from '../world/fishing.ts'
import {availableTool,type Tool} from '../world/equipment.ts'
import {readSpot,type Spot} from '../world/resume.ts'
type State={version:1,role:number,journey?:Journey,post?:Post,daily?:Daily,quests?:Quests,wardrobe?:Wardrobe,retreats?:Retreats,yard?:Yard,boksul?:BoksulLook,petOutfits?:PetOutfits,looks:number[],receipts:number[],home:Settlement,fish:Journal,gifts:number[],tool:Tool,spot:Spot}
type Reply={revision:number,state?:State|null,conflict?:boolean}
type Store=Pick<Storage,'getItem'|'setItem'>
type Transport=(body:{op:'load'}|{op:'save',revision:number,state:State})=>Promise<Reply>
type Status='saved'|'saving'|'offline'|'local'|'temporary'|'conflict'|'expired'|'newer'|'ready'
const labels:Record<Status,string>={
 saved:'서버 저장 완료',saving:'저장 중…',offline:'서버 재연결 중',local:'이 기기에 저장',
 temporary:'저장 안 됨',conflict:'저장 충돌 · 확인',expired:'저장 만료 · 재입장',newer:'새 기록 · 이어하기',ready:'계정 저장 준비됨'
}
function spawn(role:number):Spot{return {zone:'home',seed:0,x:role?.86:-.86,z:1.6,yaw:0}}
// Postgres jsonb can reorder object keys. Arrays, including the crop counters, are ordered.
function sameSave(a:State,b:State){
 const canonical=(s:State)=>JSON.stringify(s,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)
  ?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v)
 return canonical(a)===canonical(b)
}
// Standalone games used one local homestead envelope for the two seat layouts.
// Only move fields understood by the online home. Mail has its own storage.
function visitorHome(data:string|null){
 const home=settlement(data)
 const allowed=new Set([...Object.keys(settlement(null)),'fruit','forged','relics','garage','watercraft','whaleSightings','orchard','meadow','freePlots','bait','rodRack','fishingKit','seeds','fireUntil','decor','eastFarm','forage','insects','furniture','furnitureRooms','aquarium','cupboard','dishes','shares','mine','petRack','giftLog'])
 for(const k of Object.keys(home))if(!allowed.has(k))Reflect.deleteProperty(home,k)
 home.plots=home.plots.map(({dug,crop,watered})=>({dug,crop,watered}))
 return home
}
function clean(role:number,s:State,guest:boolean):State{
 if(s?.version!==1||s.role!==role||!s.home||!s.fish||!Array.isArray(s.gifts))throw Error('invalid save')
 const home=(guest?visitorHome:settlement)(JSON.stringify(s.home))
 const looks=lookCounts.map((count,i)=>{const n=s.looks?.[i]??0;return Number.isInteger(n)&&n>=0&&n<count?n:0})
 const receipts=s.receipts===undefined?[0,0,0]:s.receipts
 if(!Array.isArray(receipts)||receipts.length!==3||!receipts.every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('invalid receipts')
 return {version:1,role,home,looks,
  ...(validJourney(s.journey)?{journey:structuredClone(s.journey)}:{}),
  ...(!guest&&validPost(s.post,role)?{post:structuredClone(s.post)}:{}),
  ...(validDaily(s.daily)?{daily:{...s.daily}}:{}),
  ...(validQuests(s.quests)?{quests:structuredClone(s.quests)}:{}),
  ...(validWardrobe(s.wardrobe)?{wardrobe:structuredClone(s.wardrobe)}:{}),
  ...(validRetreats(s.retreats)?{retreats:structuredClone(s.retreats)}:{}),
  ...(validYard(s.yard)?{yard:structuredClone(s.yard)}:{}),
  ...(validOutfits(s.petOutfits,role)?{petOutfits:{...s.petOutfits}}:{}),
  ...(role===0&&isBoksulLook(s.boksul)?{boksul:s.boksul}:{}),receipts:[...receipts],fish:restore(JSON.stringify(s.fish)),tool:availableTool(s.tool,home),
  gifts:[...new Set(s.gifts.filter(i=>Number.isInteger(i)&&i>=0&&i<5))],spot:readSpot(s.spot)??spawn(role)}
}
function deviceProgress(role:number,get:(key:string)=>string|null,guest:boolean){
 function json(value:string|null){
  try{return JSON.parse(value??'null')}catch{return null}
 }
 const oldHome=get('kkuik.homestead.v1'),oldFish=get('kkuik.fishing.v1.'+(role?'park':'yun'))
 const home=guest?visitorHome(oldHome):settlement(oldHome)
 const state:State={version:1,role,looks:lookCounts.map(()=>0),receipts:[0,0,0],home,fish:restore(oldFish),tool:'',spot:spawn(role),gifts:[]}
 if(oldHome||guest){
  const retreats=json(get('kkuik.retreats.v1.'+role))
  if(validRetreats(retreats))state.retreats=retreats
  const daily=json(get('kkuik.daily.v1.'+role))
  if(validDaily(daily))state.daily=daily
  const quests=json(get('kkuik.quests.v1.'+role))
  if(validQuests(quests))state.quests=quests
  const clothes=json(get('kkuik.wardrobe.v1.'+role))
  if(validWardrobe(clothes))state.wardrobe=clothes
 }
 if(guest){
  const local=json(oldHome)
  const yard=local?.localYards?.[role],fire=local?.localFires?.[role]
  if(validYard(yard))state.yard=yard
  if(Number.isSafeInteger(fire)&&fire>=0)home.fireUntil=fire
  state.tool=availableTool(get('kkuik.tool.'+role),home)
  const pets=json(get('kkuik.pets.v1.'+role))
  if(validOutfits(pets,role))state.petOutfits=pets
  if(!role&&!state.petOutfits?.boksul){
   const boksul=get('kkuik.boksul.v1.yun')
   if(isBoksulLook(boksul))state.boksul=boksul
  }
  for(const variants of residents){
   const {id,slot}=variants[0]!
   const look=Number(get('kkuik.neighbor.v1.'+id))
   if(Number.isInteger(look)&&look>=0&&look<variants.length)state.looks[slot]=look
  }
 }
 const dirty=!!(oldHome||oldFish||state.wardrobe||state.quests||state.daily||state.retreats||
  state.tool||state.petOutfits||state.boksul||state.looks.some(Boolean))
 return {state,dirty}
}
export async function openProfile(role:number,request:Transport|null,store:Store,report:(s:Status)=>void){
 const key='kkuik.profile.v1.'+role
 const prefix=store===islandStorage?storageKey(''):'',guest=store===islandStorage&&guestStorage(),pilot=store===islandStorage&&selectedWorld()!=='kkuik'
 if(guest&&!pilot&&prefix!=='kkuik.visitor.'+(role+2)+'.')throw Error('wrong visitor seat')
 const current=()=>store!==islandStorage||storageKey('')===prefix
 function get(k:string){try{return current()?store.getItem(k):null}catch{return null}}
 const read=(s:State)=>clean(role,s,guest)
 // Prefer any server or cached visitor profile over the older standalone keys.
 let {state,dirty}=deviceProgress(role,guest?()=>null:get,false)
 let unconfirmed:State|undefined
 let revision=0,known=false,locked=false,editing=0
 let needsImport=guest&&!pilot
 const cached=get(key)
 if(cached)try{
  const raw=JSON.parse(cached)
  if(Number.isSafeInteger(raw.revision)&&raw.revision>=0){
   state=read(raw.state);revision=raw.revision;dirty=raw.dirty===true;needsImport=false
   if(dirty&&raw.unconfirmed)unconfirmed=read(raw.unconfirmed)
  }
 }catch{ /* Keep the legacy backup independent of the online profile. */ }
 function stageVisitor(){
  if(!needsImport)return
  const migration=deviceProgress(role,get,true)
  state=migration.state;dirty=migration.dirty;needsImport=false
 }
 function cache(backup=false){
  if(!current())return false
  try{
   const other=JSON.parse(get(key)??'null')
   const stale=backup||other?.revision>revision
   store.setItem(key+(stale?'.conflict':''),JSON.stringify({state,revision,dirty,unconfirmed}))
   return true
  }catch{return false}
 }
 function conflict(){
  locked=true
  if(dirty)cache(true)
  report(dirty?'conflict':'newer')
 }
 function error(e:unknown){
  if(e instanceof Error&&e.message==='expired'){report('expired');locked=true}
  else report(cache()?'offline':'temporary')
 }
 async function load(initial=false){
  if(!request||locked)return
  const before=revision
  const row=await request({op:'load'})
  if(before!==revision||locked)return
  if(!Number.isSafeInteger(row.revision)||row.revision<revision||(!row.state&&row.revision!==0))throw Error('invalid revision')
  if(initial&&!row.state)stageVisitor()
  needsImport=false
  if(row.state&&row.revision===revision+1&&unconfirmed&&sameSave(read(row.state),unconfirmed)){
   // The previous write reached the server but its reply was lost.
   revision=row.revision
   dirty=!sameSave(read(row.state),state)
  }else if(row.state&&row.revision>revision){
   if(!initial){conflict();return}
   if(dirty&&cached)cache(true)
   state=read(row.state);revision=row.revision;dirty=false
  }else if(initial&&row.state&&!dirty)state=read(row.state)
  unconfirmed=undefined
  known=true
  if(initial||revision!==before)cache()
  if(initial)report(dirty?'saving':revision?'saved':'ready')
 }
 // An offline first visit may stage local data. The next load must confirm
 // revision zero before upload, otherwise the newer server profile wins.
 if(request){try{await load(true)}catch(e){stageVisitor();error(e)}}
 else{stageVisitor();report(cache()?'local':'temporary')}
 let running:Promise<void>|undefined
 async function upload(checkFirst=false){
  if(!request||locked)return
  try{
   if(!known||unconfirmed||checkFirst)await load()
   if(known&&!dirty&&!locked)report(revision?'saved':'ready')
   while(dirty&&known&&!locked){
    report('saving')
    const n=editing
    if(guest)delete state.post
    unconfirmed=structuredClone(state)
    cache()
    const result=await request({op:'save',revision,state:unconfirmed})
    if(result.conflict){conflict();return}
    if(result.revision!==revision+1)throw Error('save incomplete')
    unconfirmed=undefined
    revision=result.revision
    dirty=n!==editing;cache()
    if(!dirty)report('saved')
   }
  }catch(e){error(e)}
 }
 function flush(checkFirst=false){
  if(!running)running=upload(checkFirst).finally(()=>{running=undefined})
  return running
 }
 function change(){
  if(guest)delete state.post
  editing++;dirty=true
  const ok=cache(locked)
  if(!locked)report(request?'saving':ok?'local':'temporary')
  return ok
 }
 async function check(){
  if(locked||!request)return
  await flush(!dirty)
 }
 return {state,flush,change,check,revision:()=>revision,ready:()=>known&&!locked,locked:()=>locked,pending:()=>dirty&&!!request}
}
export type Profile=Awaited<ReturnType<typeof openProfile>>
export async function startProfile(role:number,token:string,status:HTMLButtonElement){
 const transport:Transport=async body=>{
  const res=await fetch('/api/profile',{method:'POST',cache:'no-store',keepalive:true,
   headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
   body:JSON.stringify(body),signal:AbortSignal.timeout(8500)})
  if(res.status===409)return {revision:0,conflict:true}
  if(!res.ok)throw Error(res.status===401?'expired':'offline')
  return res.json()
 }
 let current:Status='ready'
 const p=await openProfile(role,token?transport:null,islandStorage,s=>{
  current=s;status.dataset.status=s;status.textContent=labels[s];status.hidden=false
 })
 status.onclick=()=>{
  if(p.locked()){
   const reason=current==='expired'?'저장 시간이 만료됐어.':current==='newer'?'다른 기기에 새 기록이 있어.':'다른 기기에서 먼저 저장했어. 이 화면의 변경은 서버에 반영되지 않았어.'
   if(confirm(reason+' 다시 입장해서 최신 기록을 불러올까?'))location.reload()
  }else void p.check()
 }
 const sync=()=>{if(p.pending()&&!p.locked())void p.flush()}
 setInterval(sync,1800)
 addEventListener('online',()=>void p.check())
 addEventListener('pagehide',sync)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)sync();else void p.check()})
 addEventListener('storage',e=>{if(e.key===storageKey('kkuik.profile.v1.'+role)&&!document.hidden)void p.check()})
 sync()
 return p
}
