import type {Journey} from '../../world/homes/lanterns.ts'
import {validJourney} from '../../world/homes/lantern-save.js'
import {islandStorage,storageKey,guestStorage,selectedWorld} from './island-storage.ts'
import {validPost,type Post} from '../../world/mail/post.js'
import {validDaily,type Daily} from '../../world/quests/daily.ts'
import {validQuests,type Quests} from '../../world/quests/hourly-quests.ts'
import {validWardrobe,type Wardrobe} from '../../world/wardrobe/player-clothes.ts'
import {validRetreats} from '../../world/travel/retreat.ts'
import type {Retreats} from '../travel/retreat-store.ts'
import {validYard,type Yard} from '../../world/homes/yard.ts'
import {validOutfits,type PetOutfits} from '../../world/pets/pet-looks.ts'
import {isBoksulLook,type BoksulLook} from '../../world/talk/boksul.ts'
import {lookCounts,residents} from '../../world/residents/roster/neighbors.ts'
import {refreshSettlement,settlement,type Settlement} from '../../world/land/settlement.ts'
import {validTankFor} from '../../world/homes/home-tank.ts'
import {restore,type Journal} from '../../world/fishing/catalog/fishing.ts'
import {availableTool,type Tool} from '../../world/forge/equipment.ts'
import {readSpot,type Spot} from '../../world/talk/resume.ts'
import {sameSave} from './profile-home.ts'
import {externalHome} from './profile-external.ts'
import {visitorHome} from './profile-visitor-home.ts'
type State={version:1,role:number,homeTank?:string[],journey?:Journey,post?:Post,daily?:Daily,quests?:Quests,wardrobe?:Wardrobe,retreats?:Retreats,yard?:Yard,boksul?:BoksulLook,petOutfits?:PetOutfits,looks:number[],receipts:number[],home:Settlement,fish:Journal,gifts:number[],tool:Tool,spot:Spot}
// A walk alone waits this long before it is worth a whole server save.
export const walkSaveMs=30000
type Reply={revision:number,state?:State|null,conflict?:boolean}
type Store=Pick<Storage,'getItem'|'setItem'>
export type Transport=(body:{op:'load'}|{op:'save',revision:number,state:State})=>Promise<Reply>
export type Status='saved'|'saving'|'offline'|'local'|'temporary'|'conflict'|'expired'|'newer'|'ready'
export const labels:Record<Status,string>={
 saved:'서버 저장 완료',saving:'저장 중…',offline:'서버 재연결 중',local:'이 기기에 저장',
 temporary:'저장 안 됨',conflict:'저장 충돌 · 확인',expired:'저장 만료 · 재입장',newer:'새 기록 · 이어하기',ready:'계정 저장 준비됨'
}
function spawn(role:number):Spot{return {zone:'home',seed:0,x:role?.86:-.86,z:1.6,yaw:0}}
function clean(role:number,s:State,guest:boolean):State{
 if(s?.version!==1||s.role!==role||!s.home||!s.fish||!Array.isArray(s.gifts))throw Error('invalid save')
 const home=(guest?visitorHome:settlement)(JSON.stringify(s.home)),fish=restore(JSON.stringify(s.fish))
 if(s.homeTank!==undefined&&!validTankFor(s.homeTank,fish))throw Error('invalid personal aquarium')
 const looks=lookCounts.map((count,i)=>{const n=s.looks?.[i]??0;return Number.isInteger(n)&&n>=0&&n<count?n:0})
 const receipts=s.receipts===undefined?[0,0,0]:s.receipts
 if(!Array.isArray(receipts)||![3,8,33].includes(receipts.length)||!receipts.every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('invalid receipts')
 return {version:1,role,home,looks,...(s.homeTank!==undefined?{homeTank:[...s.homeTank]}:{}),
  ...(validJourney(s.journey)?{journey:structuredClone(s.journey)}:{}),
  ...(!guest&&validPost(s.post,role)?{post:structuredClone(s.post)}:{}),
  ...(validDaily(s.daily)?{daily:{...s.daily}}:{}),
  ...(validQuests(s.quests)?{quests:structuredClone(s.quests)}:{}),
  ...(validWardrobe(s.wardrobe)?{wardrobe:structuredClone(s.wardrobe)}:{}),
  ...(validRetreats(s.retreats)?{retreats:structuredClone(s.retreats)}:{}),
  ...(validYard(s.yard)?{yard:structuredClone(s.yard)}:{}),
  ...(validOutfits(s.petOutfits,role)?{petOutfits:{...s.petOutfits}}:{}),
  ...(role===0&&isBoksulLook(s.boksul)?{boksul:s.boksul}:{}),receipts:[...receipts],fish,tool:availableTool(s.tool,home),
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
export async function openProfile(role:number,request:Transport|null,store:Store,report:(s:Status)=>void,strictAccount=false){
 const key='kkuik.profile.v1.'+role
 const prefix=store===islandStorage?storageKey(''):'',guest=store===islandStorage&&guestStorage(),pilot=store===islandStorage&&selectedWorld()!=='kkuik'
 if(guest&&!pilot&&prefix!=='kkuik.visitor.'+(role+2)+'.')throw Error('wrong visitor seat')
 const current=()=>store!==islandStorage||storageKey('')===prefix
 function get(k:string){try{return current()?store.getItem(k):null}catch{return null}}
 const read=(s:State)=>{const v=clean(role,s,guest&&!strictAccount);if(strictAccount)delete v.post;return v}
 // Prefer any server or cached visitor profile over the older standalone keys.
 let {state,dirty}=deviceProgress(role,guest||strictAccount?()=>null:get,false)
 let unconfirmed:State|undefined
 let revision=0,known=false,locked=false,editing=0,external=false,strolling=false,strolled=0 // strolling: only the position is unsaved
 let needsImport=guest&&!pilot&&!strictAccount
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
  report(dirty&&!strolling?'conflict':'newer')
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
  if(strictAccount&&(!row.state||row.revision<=0||row.conflict))throw Error('expired');if(!Number.isSafeInteger(row.revision)||row.revision<revision||(!row.state&&row.revision!==0))throw Error('invalid revision')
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
 let running:Promise<void>|undefined,busy=false // cleared at once, so that a change just after a save is not left behind
 async function upload(checkFirst=false){
  if(!request||locked)return
  busy=true
  try{
   if(!known||unconfirmed||checkFirst)await load()
   if(known&&!dirty&&!locked)report(revision?'saved':'ready')
   while(dirty&&known&&!locked){
    report('saving')
    const n=editing,walk=strolling
    strolling=true
    if(guest||strictAccount)delete state.post
    unconfirmed=structuredClone(state)
    cache()
    const result=await request({op:'save',revision,state:unconfirmed}).catch(e=>{strolling&&=walk;throw e})
    if(result.conflict){strolling&&=walk;conflict();return}
    if(result.revision!==revision+1)throw Error('save incomplete')
    unconfirmed=undefined
    revision=result.revision
    dirty=n!==editing;cache()
    if(!dirty||strolling)report('saved')
    if(strolling){strolled=Date.now();break}
   }
  }catch(e){error(e)}finally{busy=false}
 }
 function flush(checkFirst=false){
  if(external)return Promise.resolve()
  return busy?running!:running=upload(checkFirst)
 }
 function change(){
  if(guest||strictAccount)delete state.post
  editing++;dirty=true;strolling=false
  const ok=cache(locked)
  if(!locked)report(request?'saving':ok?'local':'temporary')
  return ok
 }
 // Kept on this device at once; the server hears with the next real change.
 function stroll(){
  if(!dirty){strolling=dirty=true;strolled=Date.now()}
  editing++
  if(!cache(locked)&&!locked)report('temporary')
 }
 const due=()=>dirty&&!!request&&(!strolling||Date.now()-strolled>=walkSaveMs)
 async function settle(){for(let i=0;i<3&&(!i||dirty&&strolling&&!locked);i++)await flush()}
 async function check(){
  if(locked||external||!request)return
  await flush(!dirty)
 }
 type External={changed:boolean,profileRevision:number,home?:Settlement}
 async function applyExternal<T extends External>(send:(revision:number)=>Promise<T>){
  if(external||locked||!request)throw Error('profile unavailable')
  await settle()
  if(dirty||!known||locked||external)throw Error('profile pending')
  const prior=revision,version=editing;external=true
  try{
   const reply=await send(prior)
   if(reply.changed){
    if(locked||dirty||!reply.home||reply.profileRevision!==prior+1||editing!==version||revision!==prior){conflict();throw Error('profile conflict')}
    refreshSettlement(state.home,settlement(JSON.stringify(reply.home)))
    revision=reply.profileRevision;cache();report('saved')
   }else if(reply.profileRevision!==prior){conflict();throw Error('profile changed')}
   return reply
  }catch(e){known=false;conflict();throw e}
  finally{external=false}
 }
 const transactHome=externalHome({
  prepare:async spot=>{if(!request||locked||external)return false;state.spot=spot;change();await settle();return known&&!dirty&&!locked&&!external},
  start:()=>{external=true;return {revision,editing}},
  commit:(before,reply)=>{if(locked||dirty||editing!==before.editing||reply.profileRevision!==revision+1||revision!==before.revision)return false;refreshSettlement(state.home,settlement(JSON.stringify(reply.home)));revision=reply.profileRevision;cache();report('saved');return true},
  conflict,finish:()=>{external=false}
 })
 const externalFarm=<R extends External>(send:(revision:number)=>Promise<R>)=>applyExternal(send)
 return {state,flush,change,stroll,due,check,externalFarm,transactHome,revision:()=>revision,ready:()=>known&&!locked&&!external,locked:()=>locked||external,pending:()=>dirty&&!!request}
}
export type Profile=Awaited<ReturnType<typeof openProfile>>&{commonFarm?:import('../farming/common-farm-client.ts').CommonClient;personalFarm?:import('../farming/personal-farm-client.ts').PersonalClient;roomSync?:import('../room/room-sync-client.ts').RoomSyncClient}
export {startProfile} from './profile-online.ts'
