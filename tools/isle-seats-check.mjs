// Two pages on one home island: the owner and a friend sit side by side on the
// bench, face each other over the tea table, and one takes the crate. No outside
// service is contacted.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {pack} from '../server/village-rows.js'
import {validProfile} from '../server/profile-state.js'
import {openProfile} from '../src/render/online/profile.ts'
import {homeSites} from '../src/world/homestead/sites.ts'
import {ground} from '../src/world/travel/journey.ts'
import {encode} from '../src/world/build/pieces.ts'
import {propCodeOf} from '../src/world/build/kinds.ts'
import {tryPiece} from '../src/world/build/rules.ts'
import {buildSite} from '../src/world/build/site.ts'
import {siteSeats} from '../src/world/build/lay.ts'
const owner=2,h=homeSites[owner],floor=(x,z)=>ground('home',0,x,z),site=buildSite(floor),world={role:owner,ground:floor,blocked:()=>false,people:[]},list=[]
const at=(process.env.AT??'-9,15').split(',').map(Number),kinds={bench:propCodeOf('bench'),table:propCodeOf('table'),crate:23}
const put=(code,x,z,turn=0)=>{const p={code,tint:0,x:h.x+at[0]+x,z:h.z+at[1]+z,turn},r=tryPiece(site,world,p);assert.equal(r.error||'','',code+' '+r.error);site.put(p);list.push(p)}
put(kinds.bench,0,0);put(kinds.table,-3,.5,90);put(kinds.crate,2.4,.3)
assert.equal(siteSeats(site).length,5,'two on the bench, two at the table, one on the crate')
const {open,rows,errors,close}=await import('./seats-harness.mjs')
const out=process.env.CHECK_DIR??'.local-only/isle-seats';await mkdir(out,{recursive:true})
const what=process.env.SEAT??'bench',spot={bench:[0,1.3],table:[-3,2.3],crate:[2.4,1.4]}[what],label={bench:'벤치에 앉기',table:'찻상에 앉기',crate:'상자에 걸터앉기'}[what]
const state=async role=>{
 const {state}=await openProfile(role%2,null,{getItem:()=>null,setItem(){}},()=>{})
 state.spot={zone:'home',seed:0,x:h.x+at[0]+spot[0]+(role===owner?-.4:.4),z:h.z+at[1]+spot[1],yaw:Math.PI}
 if(role===owner)state.home.build=encode(owner,list)
 assert.ok(validProfile(state,role%2),'the server accepts the save')
 return {revision:1,state}
}
for(const slot of [0,1])rows.set(slot,{revision:1,state:pack(slot,{owner:await state(slot),visitor:await state(slot+2),letters:[],farm:null},1)})
const press=async(p,l)=>{await p.waitForFunction(l=>{const b=document.querySelector('#use');return !b.hidden&&b.textContent.includes(l)},l,{timeout:40000});await p.evaluate(()=>document.querySelector('#use').click())}
let me,friend
try{
 [me,friend]=await Promise.all([open(owner),open(0)])
 for(const q of [me,friend])if(what!=='crate'||q===friend){await press(q.p,label);await q.p.waitForFunction(()=>document.querySelector('#use').textContent.includes('일어나기'));await q.p.waitForTimeout(1200)}
 await friend.p.waitForTimeout(1500)
 for(const [who,q] of [['owner',me],['friend',friend]])await q.p.screenshot({path:out+'/'+what+'-'+who+'.png'})
 await press(friend.p,'일어나기');await friend.p.waitForFunction(l=>document.querySelector('#use').textContent.includes(l),label)
 assert.deepEqual(errors,[]);console.log('PASS '+what+'; look at the captures')
}catch(e){for(const [who,q] of [['owner',me],['friend',friend]])await q?.p.screenshot({path:out+'/failed-'+what+'-'+who+'.png'}).catch(()=>{});throw e}finally{await close()}
