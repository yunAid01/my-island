// Three people of one world on the farm: how soon, and whether, each action of
// one shows on the other two screens. Real rules and SQL, a relay on this computer.
// PGLITE=<pglite dist/index.js> node --experimental-strip-types tools/four-worlds/farm-together.mjs shared|lawn
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {fourWorlds} from '../../src/world/accounts/four-worlds.js'
import {farmCenters} from '../../src/world/farming/farm-beds.ts'
import {canTill} from '../../src/world/farming/free-farm.ts'
import {onFarm} from '../../src/world/farming/fields.ts'
import {settlement} from '../../src/world/land/settlement.ts'
import {localIsland} from './browser.mjs'
const part=process.argv[2]??'shared',out='.local-only/farm-together',world='dkrc',who=fourWorlds[world].members.slice(0,3)
await mkdir(out,{recursive:true})
const island=await localIsland(),wait=ms=>new Promise(ok=>setTimeout(ok,ms)),bare=settlement(null)
let lawn;for(let r=0;r<20&&!lawn;r++)for(let a=0;a<6.2&&!lawn;a+=.3){const x=Math.round(-4+r*Math.cos(a)),z=Math.round(30+r*Math.sin(a));if([-3,0,3].every(i=>[-3,0,3].every(j=>!onFarm(x+i,z+j,2)&&canTill(bare,'home',0,{x:x+i,z:z+j}))))lawn={x,z}}
const [bx,bz]=farmCenters[0],spots=part==='lawn'?[{x:lawn.x,z:lawn.z+1.7},{x:lawn.x+5,z:lawn.z+3},{x:lawn.x-5,z:lawn.z+3}]:[{x:bx,z:bz+1.4},{x:bx+2.5,z:bz+1.5},{x:bx+5,z:bz+1.5}]
const doc=async account=>{await island.db.exec('reset role');const {rows}=await island.db.query('select * from island_four.docs where id=$1',[account]);await island.db.exec('set role anon');const s=rows[0]?.state;return typeof s==='string'?JSON.parse(s):s}
const save=async(account,change)=>{const id='e/'+world+'/'+account,state=await doc(id);change(state);await island.db.exec('reset role');await island.db.query('update island_four.docs set state=$2 where id=$1',[id,JSON.stringify(state)]);await island.db.exec('set role anon')}
const enter=(account,i)=>island.join('DKRC',account,{size:{width:760,height:560},fps:15,wait:90000,setup:async p=>{
 await p.addInitScript(()=>localStorage.setItem('kkuik.menu.pinned','0'))
 // A member always starts at the own door; here the saved place is taken instead.
 await p.route('**/api/game',async r=>{const got=await r.fetch(),body=await got.text();await r.fulfill({response:got,body:body.replace(/\{zone:"home",seed:0,x:\w+\.door\.x,z:\w+\.door\.z,yaw:0\}/,JSON.stringify({zone:'home',seed:0,...spots[i],yaw:Math.PI}))})})
}})
try{
 for(const a of who){const t=await island.join('DKRC',a);await wait(2500);await t.context.close()}
 for(const a of who)await save(a,s=>{Object.assign(s.home,{can:true,seeds:[9,9,9,9],miles:900});s.tool='shovel'})
 const seats=[];for(const [i,a] of who.entries())seats.push(await enter(a,i))
 const pages=seats.map(s=>s.p),[a,b,c]=pages
 // What each page was told about friends' own beds.
 const told=pages.map(()=>[]);pages.forEach((p,i)=>p.on('response',async r=>{if(r.url().endsWith('/api/personal-farm'))told[i]=(await r.json().catch(()=>({fields:[]}))).fields}))
 await wait(9000);await Promise.all(pages.map((p,i)=>p.screenshot({path:`${out}/${part}-start-${i}.png`})))
 const board=p=>p.evaluate(()=>document.querySelector('#studio[open] [data-job=cell0]')?.innerText+'|'+document.querySelector('#studio[open] [data-job=cell1]')?.innerText)
 const openField=async p=>{if(!await p.locator('#studio[open] .farmGrid').count()){await p.evaluate(()=>document.querySelector('#tools').click());await p.locator('[data-job=tab0]').click()}if(await p.isEnabled('[data-job=area1]'))await p.click('[data-job=area1]')}
 const since=async(what,seen,most=40)=>{const from=Date.now(),took=pages.map(()=>undefined);while(Date.now()-from<most*1000&&took.some(t=>t===undefined)){for(const [i,p] of pages.entries())if(took[i]===undefined&&await seen(p,i))took[i]=((Date.now()-from)/1000).toFixed(1);await wait(100)}console.log(what,'seen after',took.map((t,i)=>who[i]+' '+(t??'NEVER')).join(', '));return took}
 if(part==='shared'){
  await openField(b);await openField(c)
  const job=async(p,name,i,label)=>{await openField(p);await p.click(`[data-job=cell${i}]`);await p.click(`[data-job=${name}${i}]`);await p.waitForTimeout(300)
   await since(name+' on bed '+i,async(q,k)=>{if(q===p&&!await q.locator('#studio[open]').count()){if(await q.evaluate(()=>document.querySelector('#game').matches('.working,.walking')))return false;await openField(q)}return (await board(q)).split('|')[i]===label})}
  await job(a,'dig',0,'흙');await job(a,'plant',0,'당근')
  await job(c,'dig',1,'흙')
  console.log('farm',JSON.stringify((await doc('w/'+world+'/farm'))?.farm?.plots.slice(0,2)))
  await job(b,'water',0,'당근')
  await wait(48000)
  // Two hands on the same ripe bed.
  for(const p of [a,b]){await openField(p);await p.click('[data-job=cell0]')}
  await Promise.all([a,b].map(p=>p.click('[data-job=harvest0]').catch(e=>console.log('no button'))))
  await wait(14000)
  for(const w of who){const s=await doc('e/'+world+'/'+w);console.log(w,'stock',s.home.stock,'receipts',s.receipts)}
  await Promise.all(pages.map(openField));console.log('boards',await Promise.all(pages.map(board)))
 }else{
  const mine=k=>told[k].find(f=>f.seat===0)?.plots??[]
  const act=async(what,run,seen)=>{await run();await since(what,async(_,k)=>k===0||seen(mine(k)))}
  await act('till',()=>a.keyboard.press('KeyF'),l=>l.length===1)
  await wait(3000);await act('sow',async()=>{await a.keyboard.press('Space');await a.locator('#seedTalk [data-seed="0"]').click()},l=>l[0]?.crop===0)
  await wait(4000);await act('water',()=>a.keyboard.press('Space'),l=>l[0]?.watered>0)
  await wait(3000);await Promise.all(pages.map((p,i)=>p.screenshot({path:`${out}/lawn-grown-${i}.png`})))
 }
 console.log('errors',island.errors.slice(0,5));assert.deepEqual(island.errors.filter(e=>!/console/.test(e)),[])
}finally{await island.close()}
