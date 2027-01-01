// Three people of one world on the farm: how soon, and whether, each action of
// one shows on the other two screens. Real rules and SQL, a relay on this computer.
// PGLITE=<pglite dist/index.js> node --experimental-strip-types tools/four-worlds/farm-together.mjs shared|lawn|islet|orchard
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {fourWorlds} from '../../src/world/accounts/four-worlds.js'
import {farmCenters} from '../../src/world/farming/farm-beds.ts'
import {canTill} from '../../src/world/farming/free-farm.ts'
import {capeAt} from '../../src/world/homestead/capes.ts'
import {savedIn} from '../../src/world/homestead/isle-frame.ts'
import {onFarm} from '../../src/world/farming/fields.ts'
import {settlement} from '../../src/world/land/settlement.ts'
import {localIsland} from './browser.mjs'
const part=process.argv[2]??'shared',out='.local-only/farm-together',world='dkrc',who=fourWorlds[world].members.slice(0,3)
await mkdir(out,{recursive:true})
const island=await localIsland(),wait=ms=>new Promise(ok=>setTimeout(ok,ms)),bare=settlement(null)
let lawn;for(let r=0;r<20&&!lawn;r++)for(let a=0;a<6.2&&!lawn;a+=.3){const x=Math.round(-4+r*Math.cos(a)),z=Math.round(30+r*Math.sin(a));if([-3,0,3].every(i=>[-3,0,3].every(j=>!onFarm(x+i,z+j,2)&&canTill(bare,'home',0,{x:x+i,z:z+j}))))lawn={x,z}}
let isle;for(let x=-260;x<260&&!isle;x+=2)for(let z=-200;z<200&&!isle;z+=2){const at=savedIn('home',{x,z});if(at&&capeAt(x,z)===0&&[-4,0,4].every(i=>[-4,0,4].every(j=>canTill(bare,'home',0,{x:at.x+i,z:at.z+j}))))isle={x,z,at}}
const [one,two]=[25,24],[bx,bz]=farmCenters[0],spots=part==='orchard'?[{x:-35,z:-6},{x:-29,z:-6},{x:-32,z:-6}]:part==='islet'?[{x:isle.x-1,z:isle.z+1.4},{x:isle.x+1,z:isle.z+1.4},{x:isle.x,z:isle.z+2}]:part==='lawn'?[{x:lawn.x,z:lawn.z+1.7},{x:lawn.x+.9,z:lawn.z+1.2},{x:lawn.x-.9,z:lawn.z+1.2}]:[{x:bx,z:bz+1.4},{x:bx+2.5,z:bz+1.5},{x:bx+5,z:bz+1.5}]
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
 if(part==='orchard'){
  await save(who[0],s=>{s.home.orchard={seeds:[0,0,0],trees:Object.assign(Array(12).fill(null),{6:{kind:0,ready:5,grown:5,felled:false}})}})
  await save(who[1],s=>{s.home.orchard={seeds:[0,2,0],trees:[null,null,null,null,null,null]}});await save(who[2],s=>{delete s.home.orchard})
  for(const w of who)await save(w,s=>{s.receipts=s.receipts.slice(0,8)})
  await island.db.exec('reset role');await island.db.query('delete from island_four.docs where id=$1',['w/'+world+'/farm']);await island.db.exec('set role anon')
 }
 // The first one comes from before the change: own crops, and the 350 miles paid.
 await save(who[0],s=>{s.receipts=[0,0,0];if(part!=='orchard')delete s.home.orchard;s.home.eastFarm=true;s.home.plots[5]={dug:true,crop:0,watered:-1};s.home.freePlots=[{region:'home',seed:0,x:lawn.x,z:lawn.z,crop:2,watered:-1,dug:true},...part==='islet'?[{region:'home',seed:0,...isle.at,crop:0,watered:1000,dug:true}]:[]]})
 const seats=[];for(const [i,a] of who.entries())seats.push(await enter(a,i))
 const pages=seats.map(s=>s.p),[a,b,c]=pages
 // What each page was told about friends' own beds.
 const told=pages.map(()=>[]);pages.forEach((p,i)=>p.on('response',async r=>{if(r.url().endsWith('/api/personal-farm'))told[i]=(await r.json().catch(()=>({fields:[]}))).fields}))
 const beds=pages.map(()=>undefined);pages.forEach((p,i)=>p.on('response',async r=>{if(r.url().endsWith('/api/garden')){const v=await r.json().catch(()=>0);if(v&&v.revision>=(beds[i]?.revision??0))beds[i]=v}}))
 await wait(9000);{const s=await doc('e/'+world+'/'+who[0]);console.log('handed over',s.home.stock,s.home.miles,s.home.eastFarm,s.home.freePlots,s.receipts);assert.deepEqual([s.home.stock,s.home.miles,s.home.freePlots],[[1,0,1],part==='orchard'?1430:1250,part==='islet'?[{region:'home',seed:0,...isle.at,crop:0,watered:1000,dug:true}]:[]])}
 await Promise.all(pages.map((p,i)=>p.screenshot({path:`${out}/${part}-start-${i}.png`})))
 const board=p=>p.evaluate(()=>document.querySelector('#studio[open] [data-job=cell25]')?.innerText+'|'+document.querySelector('#studio[open] [data-job=cell24]')?.innerText)
 const openField=async p=>{if(!await p.locator('#studio[open] .farmGrid').count()){await p.evaluate(()=>document.querySelector('#tools').click());await p.locator('[data-job=tab0]').click()}if(await p.isEnabled('[data-job=area1]'))await p.click('[data-job=area1]')}
 const since=async(what,seen,most=40)=>{const from=Date.now(),took=pages.map(()=>undefined);while(Date.now()-from<most*1000&&took.some(t=>t===undefined)){for(const [i,p] of pages.entries())if(took[i]===undefined&&await seen(p,i))took[i]=((Date.now()-from)/1000).toFixed(1);await wait(100)}console.log(what,'seen after',took.map((t,i)=>who[i]+' '+(t??'NEVER')).join(', '));return took}
 if(part==='shared'){
  await openField(b);await openField(c)
  const job=async(p,name,i,label)=>{await openField(p);await p.click(`[data-job=cell${i}]`);await p.click(`[data-job=${name}${i}]`);await p.waitForTimeout(300)
   await since(name+' on bed '+i,async(q,k)=>{if(q===p&&!await q.locator('#studio[open]').count()){if(await q.evaluate(()=>document.querySelector('#game').matches('.working,.walking')))return false;await openField(q)}return (await board(q)).split('|')[i===one?0:1]===label})}
  await job(a,'dig',one,'흙');await job(a,'plant',one,'당근')
  await job(c,'dig',two,'흙')
  console.log('farm',JSON.stringify((await doc('w/'+world+'/farm'))?.farm?.plots.slice(24,26)))
  await job(b,'water',one,'당근')
  await wait(48000)
  // Two hands on the same ripe bed.
  for(const p of [a,b]){await openField(p);await p.click('[data-job=cell25]')}
  await Promise.all([a,b].map(p=>p.click('[data-job=harvest25]').catch(e=>console.log('no button'))))
  await wait(14000)
  for(const w of who){const s=await doc('e/'+world+'/'+w);console.log(w,'stock',s.home.stock,'receipts',s.receipts)}
  await Promise.all(pages.map(openField));const boards=await Promise.all(pages.map(board));console.log('boards',boards);assert.deepEqual(boards,Array(3).fill('흙|흙'))
  await b.reload();await wait(6000);await Promise.all(pages.map((p,i)=>p.screenshot({path:`${out}/shared-end-${i}.png`})))
 }else if(part==='orchard'){
  const look=async p=>{if(!await p.locator('#studio[open]').count())await p.evaluate(()=>document.querySelector('#tools').click());if(await p.locator('[data-job=orchard-open]').count()===0)await p.locator('[data-job=tab1]').click();await p.locator('[data-job=orchard-open]').click()}
  const spot=(p,n)=>p.evaluate(n=>[...document.querySelectorAll('#studio[open] article>div')].find(d=>d.innerText.startsWith(n+'번'))?.innerText.replace(/\s+/g,' ')??'',n)
  for(const p of pages)await look(p);console.log('number 7',await Promise.all(pages.map(p=>spot(p,7))));for(const p of pages)assert.match(await spot(p,7),/사과나무 수확 가능/)
  await b.locator('[data-job=orchard-seed1]').click();await b.locator('[data-job=orchard-plant7]').click()
  await since('plant number 8',async(p,i)=>i===1?!!beds[1]?.trees[7]:/귤나무/.test(await spot(p,8)))
  await Promise.all([a,c].map(p=>p.locator('[data-job=orchard-store6]').click()));await since('pick number 7',async(_,i)=>beds[i]?.trees[6].ready>5)
  await wait(7000);const fruit=await Promise.all(who.map(async w=>(await doc('e/'+world+'/'+w)).home.fruit?.[0]??0));console.log('apples',fruit);assert.equal(fruit.reduce((x,y)=>x+y,0),1)
  await Promise.all(pages.map((p,i)=>p.screenshot({path:`${out}/orchard-${i}.png`})));await b.reload()
 }else if(part==='islet'){
  // Seen by all, touched by nobody but its owner.
  const offers=async()=>Promise.all(pages.map(async p=>[await p.locator('#use').innerText().catch(()=>''),await p.locator('#quick').innerText().catch(()=>'')]))
  console.log('offers',await offers());for(const p of [b,c])for(const k of ['Space','KeyF']){await p.keyboard.press(k);await wait(1500)}
  await wait(5000);const own=(await doc('e/'+world+'/'+who[0])).home.freePlots;assert.equal(own[0].crop,0);assert.equal((await doc('w/'+world+'/farm'))?.farm?.lawn?.length??0,0)
  await a.keyboard.press('Space');await wait(7000);const now=(await doc('e/'+world+'/'+who[0])).home;console.log('owner',now.stock,now.freePlots);assert.equal(now.stock[0],2)
  for(const w of who.slice(1)){const s=(await doc('e/'+world+'/'+w)).home;assert.deepEqual([s.stock,s.freePlots??[]],[[0,0,0],[]])}
 }else{
  const act=async(what,run,seen)=>{await run();await since(what,async(_,k)=>seen(beds[k]?.lawn??[]))},stock=async()=>Promise.all(who.map(async w=>(await doc('e/'+world+'/'+w)).home.stock.join()))
  await act('till',()=>a.keyboard.press('KeyF'),l=>l.length===1)
  await wait(4500);console.log('lawn',beds[1].lawn,'offers',await Promise.all(pages.map(p=>p.locator('#use').innerText().catch(()=>''))));await b.screenshot({path:`${out}/lawn-b.png`});await act('sow by another',async()=>{await b.keyboard.press('Space');await b.locator('#seedTalk [data-seed="0"]').click()},l=>l[0]?.crop===0)
  await wait(4500);await act('water by the third',()=>c.keyboard.press('Space'),l=>l[0]?.watered>0)
  await wait(3000);await Promise.all(pages.map((p,i)=>p.screenshot({path:`${out}/lawn-grown-${i}.png`})))
  await wait(46000);const before=await stock()
  await act('harvest by two at once',()=>Promise.all([a,b].map(p=>p.keyboard.press('Space'))),l=>l[0]?.crop===-1)
  await wait(6000);console.log('stock',before,await stock())
  await act('back to lawn',async()=>{await c.keyboard.down('KeyU');await wait(1300);await c.keyboard.up('KeyU')},l=>l.length===0)
 }
 console.log('errors',island.errors.slice(0,5));assert.deepEqual(island.errors.filter(e=>!/console/.test(e)),[])
}finally{await island.close()}
