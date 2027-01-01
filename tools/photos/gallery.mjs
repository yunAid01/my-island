// The studio with every frame full: does everything load, and how does the long wall look?
// PGLITE=<pglite dist/index.js> node --experimental-strip-types tools/photos/gallery.mjs [dkrc|janghowon|healing|boksul] [1280x720]
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {fourWorlds} from '../../src/world/accounts/four-worlds.js'
import {photoLimits} from '../../src/world/photos/album.js'
import {studioIsland} from './studio-island.mjs'
const [world='dkrc',wide='1280x720']=process.argv.slice(2),[width,height]=wide.split('x').map(Number),people=fourWorlds[world].members.length,each=photoLimits(people).wall
const out='.local-only/photos-together/'+world+'-'+width+'-';await mkdir('.local-only/photos-together',{recursive:true})
const {island,pages:[me],use,walk}=await studioIsland({world,seats:[0],size:{width,height},photos:Array.from({length:people*each},(_,i)=>[i%people,true])})
const shot=n=>me.screenshot({path:out+n+'.png'}),asked=what=>island.requests.filter(r=>r[0]==='/api/photos'&&r[1].includes('"'+what+'"')).length
try{
 await me.waitForTimeout(3500);await shot('door')
 assert.deepEqual([asked('wall'),asked('thumbs'),asked('image')],[1,1,0],'the wall comes in one go, without the large photos')
 await walk(me,'ArrowRight',5600);await me.waitForTimeout(500);await shot('sets');await walk(me,'ArrowLeft',12500);await me.waitForTimeout(500);await shot('desks')
 await walk(me,'ArrowRight',2300);await walk(me,'ArrowUp',6000);await me.waitForTimeout(700);await shot('left')
 await use(me,'벽에 걸린');await me.waitForSelector('#photoBook .pbLeaf canvas');await me.waitForTimeout(400);await shot('one');assert.match(await me.textContent('#photoBook h2'),new RegExp(' / '+each+'$'))
 await me.keyboard.press('Escape');await me.waitForTimeout(600);await shot('person');assert.ok(await me.evaluate(()=>[...document.querySelectorAll('#photoBook .pbGrid button')].every(b=>b.scrollHeight<=b.clientHeight+2)),'no card is squashed');await me.click('#photoBook >> text=닫기')
 assert.deepEqual(island.errors.filter(e=>!/ERR_FAILED|404/.test(e)),[]);console.log('PASS a full wall in '+world+' at '+wide+':',people*each,'photos')
}catch(e){await shot('stuck');throw e}finally{await island.close()}
