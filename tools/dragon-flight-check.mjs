// 왕용용이 in the running game: up, over the sea and the roofs, a friend's view of
// it, no landing on water, and down again. Run `npm run build` first.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {pack} from '../server/village-rows.js'
import {openProfile} from '../src/render/online/profile.ts'
import {skies} from '../src/world/vehicles/dragon-flight.ts'
import {stillGround} from '../src/world/travel/journey.ts'
import {watchFrames} from './frame-cost/watch.mjs'
const out='.local-only/dragon-flight';await mkdir(out,{recursive:true})
const {open,rows,errors,close}=await import('./seats-harness.mjs')
const seat=async(role,x,z)=>{const {state}=await openProfile(role%2,null,{getItem:()=>null,setItem(){}},()=>{});state.spot={zone:'home',seed:0,yaw:0,x,z};state.home.garage=['dragon'];return {revision:1,state}}
for(const slot of [0,1])rows.set(slot,{revision:1,state:pack(slot,{owner:await seat(slot,slot?1.5:4,slot?6.5:4),visitor:await seat(slot+2,8,8),letters:[],farm:null},1)})
const setup=p=>p.addInitScript(()=>{
 const real=Date.now.bind(Date),noon=(3-new Date().getUTCHours())*3600000;Date.now=()=>real()+noon // midday on the island
 localStorage.setItem('kkuik.menu.pinned','0')}).then(()=>p.addInitScript(watchFrames))
const enter=async(role,screen)=>{const {p}=await open(role,undefined,screen,setup);await p.evaluate(()=>window.frameCost.mute(false));return p}
const dragons=p=>p.evaluate(()=>{const found=[];for(const s of window.frameCost.scenes)s.traverse(o=>{if(o.name!=='native-flying-dragon')return;for(let q=o;q;q=q.parent)if(!q.visible)return;const {x,y,z}=o.parent.position;found.push({x,y,z})});return found})
const note=p=>p.locator('#note').innerText()
const until=async(ask,ok,what,limit=60000)=>{const end=Date.now()+limit;let v;while(Date.now()<end){v=await ask();if(ok(v))return v;await new Promise(r=>setTimeout(r,250))}assert.fail(what+': '+JSON.stringify(v))}
try{
 const [a,b]=await Promise.all([enter(0,{viewport:{width:1100,height:680}}),enter(1,{viewport:{width:390,height:760},hasTouch:true})])
 const mine=async()=>(await dragons(a))[0]
 await a.waitForTimeout(2000);await a.keyboard.press('KeyB');await a.waitForSelector('#openGarage');await a.click('#openGarage')
 await a.click('#garage[open] [data-vehicle=dragon]')
 await until(mine,Boolean,'mounted');console.log('on the ground',await mine(),await note(a))
 await a.screenshot({path:out+'/1-ground.png'})
 // The friend gets on before it takes off.
 await a.click('#carpoolAction');await a.click('#carpoolPanel [data-invite]');await b.click('#carpoolAction[data-mode=invite]');await b.click('#carpoolPanel [data-accept]')
 const guest=()=>b.evaluate(()=>{let at;for(const s of window.frameCost.scenes)s.traverse(o=>{if(o.name==='carpool-seat'&&o.visible){const {x,y,z}=o.parent.position;at={x,y,z}}});return at})
 await until(guest,Boolean,'the friend sits behind')
 await a.keyboard.down('ArrowLeft');await until(mine,p=>p.y>1,'rises');await b.waitForTimeout(500);await Promise.all([a.screenshot({path:out+'/2-rising.png'}),b.screenshot({path:out+'/4-friend.png'})])
 await until(mine,p=>p.y>=skies.home.cruise-.01,'full height');await a.screenshot({path:out+'/3-over-town.png'})
 const seen=await until(()=>dragons(b),l=>l.some(p=>p.y>12),'the friend sees it fly');console.log('friend sees',seen)
 await until(mine,p=>stillGround('home',0,p.x,p.z)===null&&p.x<-150,'over the sea',150000);await a.keyboard.up('ArrowLeft')
 await a.waitForTimeout(800);await a.screenshot({path:out+'/5-over-sea.png'})
 await b.screenshot({path:out+'/7-passenger.png'});assert.ok((await guest()).y>20,'the friend flies along')
 await b.click('#carpoolAction');await until(guest,g=>!g,'the friend gets off');assert.match(await note(b),/걸어가자/)
 await b.waitForTimeout(600);await b.screenshot({path:out+'/8-passenger-off.png'})
 assert.ok(await a.isDisabled('#fish'));await a.keyboard.press('KeyF')
 const sea=await mine();await a.keyboard.press('KeyV');await a.waitForTimeout(700)
 console.log('over the sea',sea,await note(a));assert.match(await note(a),/내릴 땅이 없어/);assert.ok((await mine()).y>=skies.home.cruise-.01)
 await a.keyboard.down('ArrowRight');await until(mine,p=>p.x>-60&&stillGround('home',0,p.x,p.z)!==null,'back over land',150000);await a.keyboard.up('ArrowRight')
 await a.keyboard.press('KeyV');await until(mine,p=>!p,'got off');await a.waitForTimeout(500);await a.screenshot({path:out+'/6-landed.png'})
 assert.equal(await a.isVisible('#dismountRide'),false);await until(()=>dragons(b),l=>!l.length,'gone for the friend')
 assert.deepEqual(errors,[]);console.log('dragon flight ok')
}finally{await close()}
