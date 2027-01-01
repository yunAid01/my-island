// Three people of one world in the photo studio, in the real game over the real SQL, all on this computer.
// PGLITE=<pglite dist/index.js> node --experimental-strip-types tools/photos/together.mjs [900x600] [dkrc|boksul|jangho|healing]
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {studioIsland} from './studio-island.mjs'
const [width,height]=(process.argv[2]??'900x600').split('x').map(Number),size={width,height},out='.local-only/photos-together/'+width+'-'
const wait=ms=>new Promise(ok=>setTimeout(ok,ms))
await mkdir('.local-only/photos-together',{recursive:true})
const {island,pages,use}=await studioIsland({world:'dkrc',seats:[0,1,2],size,photos:[[0,1],[0,0],[0,1],[1,1],[1,0],[2,1]]})
try{
 const [me,...others]=pages,shot=n=>me.screenshot({path:out+n+'.png'}),company=()=>me.evaluate(()=>document.querySelector('#game').dataset.roommates),shut=()=>me.click('#photoBook >> text=닫기')
 // The friends step aside, one to each side.
 for(const [i,p] of others.entries()){await p.keyboard.down(i?'ArrowRight':'ArrowLeft');await p.waitForTimeout(900);await p.keyboard.up(i?'ArrowRight':'ArrowLeft')}
 await wait(3000);await shot('0-room');console.log('friends in the room',await company())
 // The keeper shows everybody's photos, also after one's own album and the wall were looked at.
 const counter=async n=>{
  await use(me,'찰칵이에게',n?'ArrowRight':'ArrowUp').catch(()=>use(me,'찰칵이에게','ArrowUp'));await me.waitForFunction(()=>document.querySelectorAll('#photoBook .pbPic img').length===4);await shot('keeper-'+n)
  assert.match(await me.textContent('#photoBook'),/예진|박꾸익/);assert.equal(await me.textContent('#photoBook nav [aria-current=true]'),'우리 단체')
 }
 const head=()=>me.textContent('#photoBook h2'),drawn=()=>me.waitForSelector('#photoBook .pbLeaf canvas')
 await counter(0)
 await me.click('#photoBook .pbPeople button >> nth=2');await me.waitForFunction(()=>document.querySelectorAll('#photoBook .pbPic img').length===1);await shot('one-friend')
 await me.click('#photoBook .pbPeople button >> nth=0')
 await me.click('#photoBook .pbGrid button >> nth=0');await drawn();await wait(500);await shot('group-photo')
 const first=await head();await me.keyboard.press('ArrowRight');await drawn();assert.notEqual(await head(),first,'the right arrow turns the page');assert.match(await head(),/2 \/ 4/)
 await me.click('#photoBook .pbTurn.after');await drawn();assert.match(await head(),/3 \/ 4/)
 await me.keyboard.press('ArrowLeft');await me.keyboard.press('ArrowLeft');await me.keyboard.press('ArrowLeft');await drawn();assert.match(await head(),/4 \/ 4/,'round at the ends')
 assert.equal(await me.locator('#photoBook >> text=지우기').count(),0,'a friend\'s photo is only looked at')
 await me.keyboard.press('Escape');await me.waitForSelector('#photoBook .pbGrid')
 await me.click('#photoBook nav >> text=내 사진첩');await me.waitForSelector('#photoBook .pbGrid img');await shot('own-grid');assert.equal(await me.locator('#photoBook .pbGrid img').count(),3)
 await me.click('#photoBook .pbGrid button >> nth=1');await me.waitForSelector('#photoBook .pbActs >> text=지우기');await wait(400);await shot('own-photo')
 await me.keyboard.press('ArrowRight');await me.waitForSelector('#photoBook .pbActs >> text=지우기');assert.match(await head(),/3 \/ 3/)
 await me.keyboard.press('ArrowDown');assert.equal(await me.evaluate(()=>document.activeElement.textContent),'꾸미기')
 await shut();await me.keyboard.down('ArrowDown');await wait(400);await me.keyboard.up('ArrowDown')
 await use(me,'벽에 걸린','ArrowLeft').catch(()=>use(me,'벽에 걸린','ArrowUp'));await drawn();await wait(400);await shot('wall');await shut()
 await me.keyboard.down('ArrowDown');await wait(500);await me.keyboard.up('ArrowDown');await counter(1);await shut()
 assert.equal((await company()).split(',').length,2,'both friends are still in the room')
 assert.deepEqual(island.errors.filter(e=>!/ERR_FAILED|404/.test(e)),[]);console.log('PASS the album of three people at '+width+'x'+height)
}catch(e){for(const [i,p] of island.pages.entries())await p.screenshot({path:out+'stuck'+i+'.png'}).catch(()=>{});throw e}finally{await island.close()}
