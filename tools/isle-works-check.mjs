// 꾸익 건설 in the built game: the order window, building on one's own islet,
// fishing from the deck, the swing, the hot spring and the look-out, and the
// same builds on a friend's screen. Run `npm run build` first.
//   node tools/isle-works-check.mjs [order] [play]     VIEW=390x844 for a phone
//   PLAY=1 node tools/isle-works-check.mjs    the rides and the windmill; ONLY=324 for one;
//   PLAY=2 and PLAY=3 for the ten of the third page
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {pack} from '../server/village-rows.js'
import {validProfile} from '../server/profile-state.js'
import {openProfile} from '../src/render/online/profile.ts'
import {homeSites} from '../src/world/homestead/sites.ts'
import {ground} from '../src/world/travel/journey.ts'
import {encode} from '../src/world/build/pieces.ts'
import {snap,tryPiece} from '../src/world/build/rules.ts'
import {buildSite} from '../src/world/build/site.ts'
import {siteSeats} from '../src/world/build/lay.ts'
import {place} from '../src/world/build/shape.ts'
import {capeGap} from '../src/world/homestead/capes.ts'
import {works} from '../src/world/build/works.ts'
import {officeSite} from '../src/world/build/office.ts'
const args=process.argv.slice(2),run=n=>!args.length||args.includes(n)
const owner=Number(process.env.ROLE??0),friend=owner?0:1,h=homeSites[owner],floor=(x,z)=>ground('home',0,x,z)
const [width,height]=(process.env.VIEW??'1280x720').split('x').map(Number),out='.local-only/isle-works/'+width;await mkdir(out,{recursive:true})
const site=buildSite(floor),world={role:owner,ground:floor,blocked:()=>false,people:[]},list=[]
const put=(code,x,z,turn=0)=>{const p=snap(owner,site,{code,tint:0,x:h.x+x,z:h.z+z,turn}),r=tryPiece(site,world,p);if(r.error)return false;site.put(p);list.push(p);return true}
const seek=(code,ring,turn=0)=>{for(const r of ring)for(let i=0;i<48;i++){const a=i*Math.PI/24;if(put(code,r*Math.sin(a),r*Math.cos(a),turn))return true}return false}
// Out from the front of the house until the lawn meets the beach.
const shore=(()=>{for(let i=0;i<72;i++){const a=(i%2?1:-1)*Math.ceil(i/2)*Math.PI/36+.5;for(let r=14;r<70;r+=1)if(capeGap(h.x+r*Math.sin(a),h.z+r*Math.cos(a))<0){if(put(320,r*Math.sin(a),r*Math.cos(a)))return true;break}}return false})()
assert.ok(shore,'a deck fits the shore')
if(process.env.PLAY){for(const c of process.env.PLAY==='2'?[331,330,329,335,336,333]:process.env.PLAY==='3'?[336,334,332,338,337,335]:[325,324,328,326,327])assert.ok(seek(c,[13,15,17,19,21,23,25,27,29]),'room for '+c)}else{assert.ok(seek(321,[17,19,21,23]));assert.ok(seek(322,[13,15,17]));assert.ok(seek(323,[13,15,17,19]))}
const text=encode(owner,list),seats=siteSeats(site),deck=site.standing[0]
console.log(JSON.stringify(site.standing.map(s=>[s.kind.name,(s.x-h.x).toFixed(1),(s.z-h.z).toFixed(1),s.y.toFixed(2),Math.round(s.turn)])))
// HOUR=13 shows everything by daylight, whatever the time is now.
const real=Date.now,shift=process.env.HOUR===undefined?0:((Number(process.env.HOUR)-9-new Date().getUTCHours()+48)%24)*36e5
Date.now=()=>real()+shift
const {open,rows,errors,close}=await import('./seats-harness.mjs')
async function seat(role,spots){
 const {state}=await openProfile(role%2,null,{getItem:()=>null,setItem(){}},()=>{})
 state.spot={zone:'home',seed:0,yaw:0,...spots[role]??{x:0,z:4}}
 state.home.miles=5000;state.home.wood=60;state.home.worms=5
 if(role===owner&&spots.built){state.home.build=text;state.home.isles=Object.fromEntries(list.map(p=>['build.'+works[p.code-320].id,1]))}
 assert.ok(validProfile(state,role%2),'the server accepts the save')
 return {revision:1,state}
}
async function begin(spots,roles){
 for(const slot of [0,1])rows.set(slot,{revision:1,state:pack(slot,{owner:await seat(slot,spots),visitor:await seat(slot+2,spots),letters:[],farm:null},1)})
 return Promise.all(roles.map(async r=>(await open(r,undefined,{viewport:{width,height},hasTouch:width<700},p=>p.addInitScript(ms=>{const d=Date.now;Date.now=()=>d()+ms;localStorage.setItem('kkuik.menu.pinned','0');Object.defineProperty(Storage.prototype,'setItem',{value:(f=>function(k,v){return k==='kkuik.menu.pinned'?undefined:f.call(this,k,v)})(Storage.prototype.setItem)})},shift))).p))
}
const label=p=>p.locator('#use').innerText().catch(()=>''),shot=(p,name)=>p.screenshot({path:out+'/'+name+'.png'})
const offers=(p,text)=>p.waitForFunction(t=>{const u=document.getElementById('use');return u&&!u.hidden&&u.textContent.includes(t)},text,{timeout:90000})
const press=p=>p.evaluate(()=>document.getElementById('use').click())
const local=(s,u,v)=>{const [x,z]=place(s,u,v);return {x,z}}
// Rides stand close together here: wait on the side of a ride that is furthest from its neighbours.
function sideFor(s,out){
 const {w,d}=s.kind.solids[0],front=(u,v=out)=>({...local(s,u,v),yaw:s.turn*Math.PI/180+Math.PI});if(![324,330].includes(s.code))return front
 const room=f=>Math.min(...site.standing.filter(o=>o!==s).map(o=>Math.hypot(f.x-o.x,f.z-o.z)-Math.max(o.kind.solids[0].w,o.kind.solids[0].d)/2))
 const sides=[u=>front(u),u=>front(u,-d/2-.7),u=>({...local(s,w/2+.7,u)}),u=>({...local(s,-w/2-.7,u)})]
 return sides.sort((a,b)=>room(b(0))-room(a(0)))[0]
}
try{
 if(run('order')){
  const [me]=await begin({[owner]:{x:officeSite.x+1.2,z:officeSite.z+officeSite.d+1.6,yaw:Math.PI}},[owner])
  await offers(me,'꾸익 건설');await me.waitForTimeout(6000);await shot(me,'office');await press(me)
  const menu=me.locator('#workOrder');await menu.waitFor();await me.waitForTimeout(800);await shot(me,'menu')
  assert.ok(await menu.locator('[data-build]').isDisabled())
  for(const i of [9,13,18]){await menu.locator('[data-order="'+i+'"]').scrollIntoViewIfNeeded();await me.waitForTimeout(500);await shot(me,'menu-'+i)}
  await menu.locator('[data-order="0"]').click();assert.match(await menu.locator('.foot p').innerText(),/준비 완료/);assert.equal(await menu.locator('.purse.miles').innerText(),'4,400')
  await menu.locator('[data-order="2"]').click();await shot(me,'ordered');await menu.locator('[data-build]').click()
  const table=me.locator('#isleBuild');await table.waitFor();await me.waitForTimeout(1500);await shot(me,'table')
  await table.locator('.bStrip [data-code="322"]').click()
  let pets=0 // The pet house is there from the start and counts as a piece.
  const count=async()=>Number((await table.locator('.bTitle small').innerText()).split('/')[0])-pets
  pets=await count()
  for(const [a,b] of [[.3,.5],[.7,.45],[.25,.4],[.75,.6]]){await me.mouse.click(width*a,height*b);if(await count())break;console.log('swing refused',await table.locator('output').innerText())}
  assert.equal(await count(),1);await me.waitForTimeout(900);await shot(me,'swing-built')
  assert.ok(await table.locator('.bStrip [data-code="322"]').isDisabled(),'only as many as were ordered')
  // Out to the beach, where a deck finds its own way over the water.
  await table.locator('.bStrip [data-code="320"]').click()
  await me.waitForTimeout(700)
  for(const [a,b] of [[.5,.42],[.5,.5],[.3,.5],[.7,.5],[.5,.35]]){await me.mouse.click(width*a,height*b);if(await count()===2)break;console.log('deck refused',await table.locator('output').innerText())}
  assert.equal(await count(),2,'the deck stands');await me.waitForTimeout(900);await shot(me,'deck-built')
  await table.locator('[data-act=reset]').click();await table.locator('[data-act=yes]').click();assert.ok(await count()<=0)
  assert.ok(!await table.locator('.bStrip [data-code="322"]').isDisabled(),'a cleared build is back in the store')
  await table.locator('[data-act=close]').click();await me.context().close()
 }
 if(process.env.PLAY){
  // Two on every ride at once, seen from both screens.
  const words={325:'회전목마',324:'대관람차',328:'쉬기',326:'시소',327:'트램펄린',329:'열기구',330:'기차',331:'바이킹',332:'찻잔',333:'미끄럼틀',334:'튜브',335:'나무 위',336:'정자',337:'모닥불',338:'분수'}
  for(const s of site.standing){
   const word=words[s.code];if(!word||process.env.ONLY&&!process.env.ONLY.includes(s.code))continue
   const out=s.code===328?3.4:s.code===335?2.6:s.code===337?2.9:s.kind.solids[0].d/2+.7,spot=sideFor(s,out),[me,pal]=await begin({built:true,[owner]:spot(-.8),[friend]:spot(.8)},[owner,friend])
   await offers(me,word);await me.waitForTimeout(3000);await shot(me,'ride-'+s.code);await press(me);await offers(pal,word);await press(pal)
   for(let i=0;i<([324,329,331,333].includes(s.code)?3:1);i++){await me.waitForTimeout(i?5000:3500);await shot(me,'ride-'+s.code+'-on'+(i||''))}
   await shot(pal,'ride-'+s.code+'-friend');assert.match(await label(me),/그만 타기|일어나기|내려가기/);await press(me);await me.waitForFunction(()=>!/그만 타기|일어나기|내려가기/.test(document.getElementById('use').textContent),undefined,{timeout:20000})
   await Promise.all([me,pal].map(p=>p.context().close()))
  }
 }else if(run('play')){
  const end=local(deck,0,3.6),swing=seats.filter(s=>s.swing!==undefined),bath=seats.filter(s=>s.label.includes('탕')),view=seats.find(s=>s.view)
  const beside=(s,d)=>({x:s.x+Math.sin(s.yaw)*d,z:s.z+Math.cos(s.yaw)*d})
  const stops=[['swing',{...beside(swing[0],1.1),yaw:swing[0].yaw},{...beside(swing[1],1.1),yaw:0},'그네'],['spring',{...beside(bath[0],-1.6),yaw:0},{...beside(bath[1],-1.6),yaw:0},'노천탕'],['tower',{...beside(view,2.4),yaw:view.yaw+Math.PI},{...beside(view,3.4),yaw:0},'전망대']]
  for(const [name,mine,theirs,word] of stops.filter(s=>!process.env.ONLY||process.env.ONLY.includes(s[0]))){
   const [me,pal]=await begin({built:true,[owner]:mine,[friend]:theirs},[owner,friend])
   await offers(me,word);await me.waitForTimeout(3000);await shot(me,name);await press(me)
   if(name!=='tower'){await offers(pal,word);await press(pal)}
   await me.waitForTimeout(6000);await shot(me,name+'-seated');await shot(pal,name+'-friend')
   assert.match(await label(me),/내리기|일어나기|내려가기/);await press(me);await me.waitForTimeout(800);await shot(me,name+'-after')
   await Promise.all([me,pal].map(p=>p.context().close()))
  }
  if(!process.env.ONLY||process.env.ONLY.includes('deck')){
   // Leaving the game on a deck brings you back to the beach beside it.
   const [me]=await begin({built:true,[owner]:{...end,yaw:deck.turn*Math.PI/180}},[owner])
   await me.waitForTimeout(9000);await shot(me,'deck-return');await me.context().close()
   // Walk out over the boards and cast from the end.
   const [walker]=await begin({built:true,[owner]:{...local(deck,0,-4.1),yaw:0}},[owner]),a=deck.turn*Math.PI/180
   const keys=[Math.abs(Math.sin(a))>.3&&(Math.sin(a)>0?'ArrowRight':'ArrowLeft'),Math.abs(Math.cos(a))>.3&&(Math.cos(a)>0?'ArrowDown':'ArrowUp')].filter(Boolean)
   await walker.waitForTimeout(9000);for(const k of keys)await walker.keyboard.down(k)
   await walker.waitForTimeout(6000);for(const k of keys)await walker.keyboard.up(k)
   await shot(walker,'deck-end');await offers(walker,'낚시');await press(walker);await walker.waitForTimeout(5000);await shot(walker,'deck-fishing')
   await walker.context().close()
  }
 }
 assert.deepEqual(errors,[]);console.log('ok')
}finally{await close()}
