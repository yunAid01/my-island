// Two pages on one simulated relay: a castle saved by one player stands on the
// other's screen, and a piece set down now arrives there. Low walls and fences
// also run down to the shore. No outside service is contacted.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {pack} from '../server/village-rows.js'
import {validProfile} from '../server/profile-state.js'
import {openProfile} from '../src/render/online/profile.ts'
import {homeSites} from '../src/world/homestead/sites.ts'
import {ground} from '../src/world/travel/journey.ts'
import {toSaved} from '../src/world/homestead/isle-frame.ts'
import {decode,encode} from '../src/world/build/pieces.ts'
import {buildLimit} from '../src/world/build/save.js'
import {castle} from './frame-cost/castle.mjs'
import {line,snap,tryPiece} from '../src/world/build/rules.ts'
import {buildSite} from '../src/world/build/site.ts'
const owner=2,h=homeSites[owner],floor=(x,z)=>ground('home',0,x,z)
const site=buildSite(floor),world={role:owner,ground:floor,blocked:()=>false,people:[]},list=[],refused={}
const put=p=>{const at=tryPiece(site,world,p);if(at.error){refused[at.error]=(refused[at.error]??0)+1;return false}site.put(p);list.push(p);return true}
const one=(code,x,z,turn=0,tint=0)=>put({code,tint,x:h.x+x,z:h.z+z,turn})
const row=(code,a,b,tint=0)=>{for(const p of line(owner,site,{code,tint,x:0,z:0,turn:0},{x:h.x+a[0],z:h.z+a[1]},{x:h.x+b[0],z:h.z+b[1]},true))put(p)}
const front=17.6
const arch=snap(owner,site,{code:14,tint:0,x:h.x+.9,z:h.z+front,turn:0}),gate=arch.x-h.x
assert.ok(put(arch),'the magnet sets a gate across the road')
for(const [x,z] of [[-13,front],[-13,4]]){one(11,x,z);one(11,x,z);one(13,x,z)}
one(10,gate-1,arch.z-h.z,arch.turn);one(10,gate+1,arch.z-h.z,arch.turn)
for(const code of [7,10]){row(code,[gate-2.2,arch.z-h.z],[-12,front]);row(code,[gate+2.2,arch.z-h.z],[10,front]);row(code,[-13,front-1],[-13,5])}
one(11,11,front);one(12,11,front)
for(const x of [-2.2,3.8])one(17,x,front+1.6)
for(const x of [-6,-9])one(22,x,14);one(21,-7.5,11,20);one(23,-10,8,10);one(23,-10,8,10);one(16,-4,14)
row(0,[-14.5,4],[-40,2]);row(2,[-14.5,10],[-40,14],1);row(3,[4,24],[4,44])
// FULL=1 fills the island to three short of the limit.
if(process.env.FULL)for(const p of decode(owner,castle(owner)))if(list.length<buildLimit-3)put(p)
console.log(JSON.stringify({pieces:list.length,refused,low:Math.min(...site.standing.map(s=>s.y)).toFixed(2),high:Math.max(...site.standing.map(s=>s.y)).toFixed(2)}))
const {open,rows,errors,close}=await import('./seats-harness.mjs')
const out=process.env.CHECK_DIR??'.local-only/isle-share';await mkdir(out,{recursive:true})
const state=async role=>{
 const {state}=await openProfile(role%2,null,{getItem:()=>null,setItem(){}},()=>{})
 state.spot={zone:'home',seed:0,x:h.x+1.2+(role%2)*1.6,z:h.z+20.5,yaw:Math.PI}
 if(role===0&&process.env.SPOT){const [x,z]=process.env.SPOT.split(',').map(Number);Object.assign(state.spot,{x:h.x+x,z:h.z+z})}
 // An ornament from the older village table waits on the lawn to be taken over.
 if(role===owner){const {x,z}=toSaved(Math.round(h.x-20),Math.round(h.z+20));state.home.build=encode(owner,list);state.home.decor=[['bench',x,z,1]]}
 assert.ok(validProfile(state,role%2),'the server accepts the save')
 return {revision:1,state}
}
for(const slot of [0,1])rows.set(slot,{revision:1,state:pack(slot,{owner:await state(slot),visitor:await state(slot+2),letters:[],farm:null},1)})
const count=p=>p.locator('#isleBuild .bTitle small').innerText().then(t=>Number(t.split('/')[0]))
try{
 const [me,friend]=await Promise.all([open(owner),open(0)])
 await friend.p.waitForFunction(r=>!!localStorage.getItem('kkuik.isle.v1.'+r)||Object.keys(localStorage).some(k=>k.endsWith('kkuik.isle.v1.'+r)),owner,{timeout:60000})
 const copy=()=>friend.p.evaluate(r=>localStorage.getItem(Object.keys(localStorage).find(k=>k.endsWith('kkuik.isle.v1.'+r))),owner)
 assert.equal(await copy(),encode(owner,list),"the friend's page holds the same castle")
 const bare=await friend.p.addStyleTag({content:'#game>:not(canvas){visibility:hidden!important}'})
 await me.p.waitForTimeout(2500)
 await Promise.all([me.p.screenshot({path:out+'/own.png'}),friend.p.screenshot({path:out+'/friend.png'})])
 await friend.p.keyboard.down('ArrowUp');await friend.p.waitForTimeout(2500);await friend.p.keyboard.up('ArrowUp')
 await friend.p.waitForTimeout(700);await friend.p.screenshot({path:out+'/friend-walk.png'})
 await bare.evaluate(e=>e.remove())
 await me.p.evaluate(()=>{document.querySelector('#satchel').click();document.querySelector('#openYard').click()})
 await me.p.waitForSelector('#isleBuild[open]',{timeout:40000});await me.p.waitForTimeout(800)
 await me.p.screenshot({path:out+'/table.png'})
 if(process.env.DEBUG)console.log(await me.p.evaluate(()=>Object.entries(localStorage).filter(([k])=>/profile/.test(k)).map(([k,v])=>k+' '+JSON.stringify(JSON.parse(v).state?.home?.decor))),await me.p.innerText('#isleBuild output'))
 // So does the pet house, which its owner has not moved yet.
 // A filled lawn has no room for either.
 const began=list.length+(process.env.FULL?0:2)
 assert.equal(await count(me.p),began,'the older ornament can be moved here too')
 const {width,height}=me.p.viewportSize(),was=await copy()
 for(let i=0;i<4;i++){await me.p.mouse.move(width/2,height/2.4);await me.p.mouse.wheel(0,240)}
 await me.p.waitForTimeout(800);await me.p.screenshot({path:out+'/table-far.png'})
 await me.p.locator('[data-tab=garden]').click();await me.p.locator('.bStrip button').first().click()
 for(const [x,y] of [[.35,.45],[.3,.5],[.4,.35],[.65,.5]]){await me.p.mouse.click(width*x,height*y);if(await count(me.p)>began)break}
 await friend.p.waitForTimeout(3500)
 assert.notEqual(await copy(),was,'a new piece reaches the friend')
 assert.deepEqual(errors,[]);console.log('PASS castle shared; look at the captures')
}finally{await close()}
