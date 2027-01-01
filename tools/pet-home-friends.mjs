// Two members at one pet house, in the built game: a friend sees the same pets
// at the same games, on the same bus. Run `npm run build` first.
// STAY names the pets that stay at the house; without it all of them do.
//   STAY=tiger,curl node tools/pet-home-friends.mjs [owner] [friend]
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {pack} from '../server/village-rows.js'
import {openProfile} from '../src/render/online/profile.ts'
import {capeTreeBlocked} from '../src/world/homestead/cape-trees.ts'
import {homeSolid} from '../src/world/homestead/sites.ts'
import {walkingGround} from '../src/world/travel/journey.ts'
import {onFloor,petSpot} from '../src/world/pet-home/spot.ts'
import {cycle,shift} from '../src/world/pet-home/school-run.ts'
const placeOf=role=>petSpot(role,(x,z)=>walkingGround('home',0,x,z),(x,z)=>homeSolid(x,z)||capeTreeBlocked(x,z))
const owner=Number(process.argv[2]??2),friend=Number(process.argv[3]??0),wait=ms=>new Promise(ok=>setTimeout(ok,ms))
const spot=placeOf(owner),stands=new Map([[owner,onFloor(spot,-1.6,4)],[friend,onFloor(spot,-.2,4.6)]])
await mkdir('.local-only',{recursive:true})
const {open,rows,errors,close}=await import('./seats-harness.mjs')
const seat=async role=>{const {state}=await openProfile(role%2,null,{getItem:()=>null,setItem(){}},()=>{});state.spot={zone:'home',seed:0,yaw:Math.PI,...stands.get(role)??{x:0,z:40}};return {revision:1,state}}
for(const slot of [0,1])rows.set(slot,{revision:1,state:pack(slot,{owner:await seat(slot),visitor:await seat(slot+2),letters:[],farm:null},1)})
// One clock for both: noon, a minute and a half before the school bus is due.
const noon=Math.ceil((Date.now()/1000-4*3600)/86400)*86400+4*3600,run=Math.ceil((noon-owner*shift)/cycle)*cycle+owner*shift,ahead=Math.round((run-75)*1000-Date.now()),clock=()=>(Date.now()+ahead)/1000-run
const page=role=>open(role,undefined,{viewport:{width:760,height:560}},p=>p.addInitScript(({role,owner,ahead,run,stay})=>{
 localStorage.setItem('kkuik.menu.pinned','0')
 const real=Date.now;Date.now=()=>real()+ahead
 if(role===owner)for(const k of ['kkuik.visitor.'+role+'.','kkuik.visitor.'+role+'.kkuik.',''])localStorage.setItem(k+(stay?'kkuik.petlife.v2.':'kkuik.petlife.v1.')+role%2,stay?JSON.stringify({loose:run-100,stay:stay.split(',')}):String(run-100))
},{role,owner,ahead,run,stay:process.env.STAY}))
const seats=[]
try{
 for(const role of [owner,friend])seats.push(await page(role))
 for(const s of [-20,-8,6,12]){
  await wait(Math.max(0,(s-clock())*1000))
  await Promise.all(seats.map(({p},i)=>p.screenshot({path:`.local-only/pet-friends-${i?'friend':'owner'}-${s}.png`})))
  console.log(s,clock().toFixed(1))
 }
 assert.deepEqual(errors,[]);console.log('PASS pet friends',owner,friend)
}finally{for(const {context} of seats)await context.close();await close()}
