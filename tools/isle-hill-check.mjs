// The fifth member builds in the yard on the hill, over the real SQL and handlers:
// PGLITE=<pglite dist/index.js> node tools/isle-hill-check.mjs   (after `npm run build`)
import assert from 'node:assert/strict'
import {localIsland} from './four-worlds/browser.mjs'
import {fourWorlds} from '../src/world/accounts/four-worlds.js'
const {label,members}=fourWorlds.dkrc,isle=await localIsland(),size={width:1280,height:720}
const enter=async()=>{
 const {p,context}=await isle.join(label,members[4],{size})
 // The table opens once its part of the game has arrived.
 for(let i=0;i<20&&!await p.locator('#isleBuild[open]').count();i++){await p.evaluate(()=>{document.querySelector('#satchel').click();document.querySelector('#openYard').click()});await p.waitForTimeout(1000)}
 const table=p.locator('#isleBuild');return {p,context,table,count:async()=>Number((await table.locator('.bTitle small').innerText()).split('/')[0])}
}
try{
 const a=await enter();await a.p.waitForTimeout(1500);await a.p.screenshot({path:'.local-only/hill-yard-open.png'})
 await a.table.locator('nav [data-tab=castle]').click();await a.table.locator('.bStrip [data-code="7"]').click()
 const [x,y]=(process.env.AT??'880,150').split(',').map(Number)
 await a.p.mouse.move(x,y);await a.p.mouse.down();await a.p.mouse.move(x+80,y,{steps:4});await a.p.mouse.move(x+200,y,{steps:4});await a.p.mouse.up()
 console.log('walls',await a.count(),await a.table.locator('output').innerText())
 await a.p.waitForTimeout(2500);await a.p.screenshot({path:'.local-only/hill-yard-wall.png'})
 const built=await a.count();assert.ok(built>1)
 await a.table.locator('[data-act=close]').click();await a.p.waitForTimeout(6000);await a.p.screenshot({path:'.local-only/hill-yard-game.png'});await a.context.close()
 const b=await enter();assert.equal(await b.count(),built,'a fresh browser gets it back from the server')
 const docs=(await isle.db.query("select count(*)::int n from island_four.docs where state::text like '%\"build\"%'").catch(async()=>{await isle.db.exec('reset role');return isle.db.query("select count(*)::int n from island_four.docs where state::text like '%\"build\"%'")})).rows[0].n
 assert.equal(docs,1,'only this member in this world holds it');console.log('PASS',built,'pieces kept')
}finally{await isle.close()}
