// Furniture carried by hand inside the house, on a PC and a phone: slide,
// slant, refusal, save and the same room after coming back in.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {pack,unpack} from '../server/village-rows.js'
import {openProfile} from '../src/render/online/profile.ts'
import {mainHomes} from '../src/world/homes/main-homes.ts'
import {firstSpace} from '../src/world/furniture/furniture.ts'
import {housePlan} from '../src/world/homes/house-plan.ts'
const {open,rows,errors,close}=await import('./seats-harness.mjs')
const out='.local-only/room-hand';await mkdir(out,{recursive:true})
const plan=housePlan(0),set=[];for(const i of [3,6,2])set.push(firstSpace(plan,set,i))
const state=async role=>{
 const {state}=await openProfile(role%2,null,{getItem:()=>null,setItem(){}},()=>{}),{door}=mainHomes[role]
 state.spot={zone:'home',seed:0,x:door.x,z:door.z,yaw:Math.PI}
 state.home.furniture=set.map(p=>p.index);state.home.furnitureRooms={[role%2+'.0']:set}
 return {revision:1,state}
}
for(const slot of [0,1])rows.set(slot,{revision:1,state:pack(slot,{owner:await state(slot),visitor:await state(slot+2),letters:[],farm:null},1)})
const stored=role=>{const row=unpack(role%2,rows.get(role%2));return (role<2?row.owner:row.visitor).state.home.furnitureRooms[role%2+'.0'].find(p=>p.index===3)}
async function table(p){
 await p.waitForFunction(()=>{const b=document.querySelector('#use');return !b.hidden&&b.textContent.includes('의 집 들어가기')},{},{timeout:30000})
 await p.evaluate(()=>document.querySelector('#use').click())
 await p.waitForSelector('#game.indoors',{state:'attached',timeout:30000})
}
async function check(role){
 const {p}=await open(role),wide=role===0,shot=n=>p.screenshot({path:`${out}/${wide?'pc':'phone'}-${n}.png`})
 await table(p);await p.click('#openRoomDecor');await p.click('#roomDecor [data-part=furniture]');await p.waitForTimeout(1200)
 const box=await p.locator('#roomDecor').boundingBox(),size=p.viewportSize()
 const area=wide?{w:box.x,h:size.height}:{w:size.width,h:box.y}
 // Look for the stool with a finger, the way a player would.
 const chosen=()=>p.locator('#roomDecor [data-placed="3"][aria-pressed=true]').count()
 let at
 for(let y=.35;y<.9&&!at;y+=.05)for(let x=.1;x<.95;x+=.05){await p.mouse.click(area.w*x,area.h*y);if(await chosen()){at=[area.w*x,area.h*y];break}}
 assert.ok(at,'the stool can be pressed in the room');await shot('chosen')
 await p.mouse.move(...at);await p.mouse.down();await p.mouse.move(-20+area.w,6,{steps:5});await shot('refused')
 const word=await p.innerText('#roomDecor output');await p.mouse.up()
 assert.ok(await p.locator('#roomDecor output').isVisible())
 const slides=[[-.13,.09],[.13,.05],[.2,-.06],[-.2,0],[0,.12],[.07,-.1]];let moved=false
 for(const [dx,dy] of slides){
  await p.waitForTimeout(450) // The piece glides back first.
  await p.mouse.move(...at);await p.mouse.down();await p.mouse.move(at[0]+area.w*dx,at[1]+area.h*dy,{steps:5})
  const fits=(await p.innerText('#roomDecor output')).startsWith('손을');await p.mouse.up()
  if(fits){moved=true;break}
 }
 assert.ok(moved,'the stool slides to a free place')
 await p.locator('#roomDecor [data-turn]').fill('13');await p.waitForTimeout(500);await shot('moved')
 await p.click('#saveRoomDecor')
 for(let i=0;i<60&&stored(role).x===set[0].x&&stored(role).z===set[0].z;i++)await p.waitForTimeout(250)
 const now=stored(role);console.log(role,word,JSON.stringify(set[0]),'->',JSON.stringify(now))
 assert.notDeepEqual([now.x,now.z],[set[0].x,set[0].z]);assert.equal(now.turn,13/32)
 await p.waitForTimeout(600);await shot('room')
}
try{await Promise.all([check(0),check(3)]);assert.deepEqual(errors,[]);console.log('PASS')}finally{await close()}
