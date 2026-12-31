// Two pages in one house: the owner and a visiting friend share the sofa, the
// friend plays with the lamp and the music, and both lie down. Captures only of
// a simulated relay; no outside service is contacted.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {pack} from '../server/village-rows.js'
import {validProfile} from '../server/profile-state.js'
import {openProfile} from '../src/render/online/profile.ts'
import {mainHomes} from '../src/world/homes/main-homes.ts'
import {housePlan} from '../src/world/homes/house-plan.ts'
import {canPlace} from '../src/world/furniture/furniture.ts'
const {open,rows,mail,errors,close}=await import('./seats-harness.mjs')
const out=process.env.CHECK_DIR??'.local-only/room-together';await mkdir(out,{recursive:true})
const door=mainHomes[2].door,plan=housePlan(1)
const pieces=JSON.parse(process.env.PIECES??'null')??[{index:0,x:0,z:2.5,turn:0},{index:2,x:2.5,z:3,turn:0},{index:5,x:-2.5,z:3,turn:0},{index:8,x:4,z:0,turn:0},{index:7,x:-.5,z:-1.5,turn:0}]
pieces.forEach((p,i)=>assert.ok(canPlace(plan,pieces.slice(0,i),p),'fits '+p.index))
const state=async role=>{
 const {state}=await openProfile(role%2,null,{getItem:()=>null,setItem(){}},()=>{})
 state.spot={zone:'home',seed:0,x:door.x,z:door.z,yaw:Math.PI}
 if(role===2)Object.assign(state.home,{levels:[1,0],furniture:pieces.map(p=>p.index),furnitureRooms:{'0.0':pieces}})
 assert.ok(validProfile(state,role%2),'the server accepts the save')
 return {revision:1,state}
}
for(const slot of [0,1])rows.set(slot,{revision:1,state:pack(slot,{owner:await state(slot),visitor:await state(slot+2),letters:[],farm:null},1)})
const said=p=>p.evaluate(()=>[document.querySelector('#use').textContent,document.querySelector('#game').dataset.roommates])
const use=async(p,label)=>{await p.waitForFunction(l=>{const b=document.querySelector('#use');return !b.hidden&&b.textContent.includes(l)},label,{timeout:30000}).catch(async e=>{await p.screenshot({path:out+'/stuck.png'});console.log(label,await said(p));throw e});await p.evaluate(()=>document.querySelector('#use').click())}
const until=(p,label)=>p.waitForFunction(l=>document.querySelector('#use').textContent.includes(l),label,{timeout:15000})
// Walks one way until the button offers what is wanted.
const walk=async(p,key,label)=>{await p.keyboard.down(key);try{await until(p,label)}finally{await p.keyboard.up(key)}}
const both=async(name)=>{for(const [who,q] of [['host',host],['guest',guest]])await q.p.screenshot({path:out+'/'+name+'-'+who+'.png'})}
let host,guest
try{
 [host,guest]=await Promise.all([open(2),open(0)])
 await use(host.p,'들어가기')
 await host.p.waitForSelector('#game.indoors',{state:'attached',timeout:60000})
 await use(guest.p,'의 집 방문하기')
 await guest.p.click('.visitCard [data-yes]')
 await host.p.locator('.visitCard[data-kind=ask] [data-yes]').click({timeout:60000})
 await guest.p.waitForSelector('#game.indoors',{state:'attached',timeout:60000})
 for(const q of [host,guest]){await walk(q.p,'ArrowUp','소파에 앉기');await use(q.p,'소파에 앉기');await until(q.p,'일어나기')}
 await guest.p.waitForTimeout(2500);await both('1-sofa')
 await use(guest.p,'일어나기');await walk(guest.p,'ArrowRight','조명');await use(guest.p,'조명')
 await guest.p.waitForTimeout(1500);await both('2-lamp')
 assert.ok(mail.some(m=>m.mail?.kind==='room-use'&&m.mail.on.includes(2)),'the lamp is told to the other page')
 await use(host.p,'일어나기');await walk(host.p,'ArrowLeft','축음기');await use(host.p,'축음기')
 // Round the lamp, along the wall and back to the side of the bed.
 for(const [key,time] of [['ArrowDown',900],['ArrowRight',4000],['ArrowUp',1000]]){await guest.p.keyboard.down(key);await guest.p.waitForTimeout(time);await guest.p.keyboard.up(key)}
 await walk(guest.p,'ArrowLeft','침대에 눕기');await use(guest.p,'침대에 눕기');await guest.p.waitForTimeout(3000);await both('3-bed-and-music')
 assert.deepEqual(errors,[]);console.log('PASS together on the sofa, lamp, music and bed; look at the captures')
}catch(e){if(host&&guest)await both('failed').catch(()=>{});throw e}finally{await close()}
