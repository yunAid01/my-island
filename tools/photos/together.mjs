// Three people of one world in the photo studio, in the real game over the real SQL, all on this computer.
// PGLITE=<pglite dist/index.js> node --experimental-strip-types tools/photos/together.mjs [900x600]
import assert from 'node:assert/strict'
import {mkdir,readFile} from 'node:fs/promises'
import {randomUUID} from 'node:crypto'
import {chromium} from 'playwright'
import {saveKeyHex} from '../four-worlds/scenario.mjs'
import {localIsland} from '../four-worlds/browser.mjs'
const [width,height]=(process.argv[2]??'900x600').split('x').map(Number),size={width,height},out='.local-only/photos-together/'+width+'-'
const who=['jiwon','yejin','seoyeon'],wait=ms=>new Promise(ok=>setTimeout(ok,ms))
await mkdir('.local-only/photos-together',{recursive:true})
const island=await localIsland(),schema=await readFile(new URL('./schema.sql',import.meta.url),'utf8')
async function pictures(){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),p=await b.newPage()
 const all=await p.evaluate(()=>[['#f7a3b5','지원 1'],['#f2b63f','지원 2'],['#7fb8e6','지원 3'],['#8fce8a','예진 1'],['#c48ad0','예진 2'],['#e8875f','서연 1']].map(([c,t],i)=>{
  const draw=w=>{const k=document.createElement('canvas');k.width=w;k.height=i%2?w*1.3:w*.7;const g=k.getContext('2d');g.fillStyle=c;g.fillRect(0,0,k.width,k.height);g.fillStyle='#fff';g.font='bold '+w/6+'px sans-serif';g.fillText(t,w*.25,k.height/2);return k.toDataURL('image/jpeg',.8).split(',')[1]}
  return {image:draw(960),thumb:draw(200)}
 }));await b.close();return all
}
try{
 await island.db.exec('reset role');await island.db.exec(schema)
 const scope=(await island.db.query('select island_four.scope_of($1) as s',[saveKeyHex])).rows[0].s,shots=await pictures(),owner=[0,0,0,1,1,2],hung=[1,0,1,1,0,1]
 for(const [i,s] of shots.entries())await island.db.query('insert into island_four.photos(scope,world,account,id,taken,place,image,thumb,decor,hung) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',[scope,'dkrc',who[owner[i]],randomUUID(),Date.now()-i*864e5,'home',s.image,s.thumb,JSON.stringify({frame:0,filter:0,marks:[],lines:[],words:[]}),!!hung[i]])
 await island.db.exec('set role anon')
 const atDoor=p=>p.route('**/api/game',async r=>{const got=await r.fetch(),body=await got.text();await r.fulfill({response:got,body:body.replace(/\{zone:"home",seed:0,x:\w+\.door\.x,z:\w+\.door\.z,yaw:0\}/,JSON.stringify({zone:'home',seed:0,x:93.4,z:101.3,yaw:0}))})})
 const pages=(await Promise.all(who.map(a=>island.join('DKRC',a,{size,fps:15,wait:120000,setup:atDoor})))).map(x=>x.p)
 const use=async(p,label,key)=>{if(key)await p.keyboard.down(key);try{await p.waitForFunction(l=>{const b=document.querySelector('#use');return !b.hidden&&b.textContent.includes(l)},label,{timeout:40000})}finally{if(key)await p.keyboard.up(key)}await p.evaluate(()=>document.querySelector('#use').click())}
 for(const p of pages){await use(p,'사진관');await p.waitForFunction(()=>document.querySelector('#game').dataset.shop==='studio');await p.focus('body')}
 const [me,...others]=pages,shot=n=>me.screenshot({path:out+n+'.png'}),company=()=>me.evaluate(()=>document.querySelector('#game').dataset.roommates),shut=()=>me.click('#photoBook >> text=닫기')
 // The friends step aside, one to each side.
 for(const [i,p] of others.entries()){await p.keyboard.down(i?'ArrowRight':'ArrowLeft');await p.waitForTimeout(900);await p.keyboard.up(i?'ArrowRight':'ArrowLeft')}
 await wait(3000);await shot('0-room');console.log('friends in the room',await company())
 // The keeper shows everybody's photos, also after one's own album and the wall were looked at.
 const counter=async n=>{
  await use(me,'찰칵이에게',n?'ArrowRight':'ArrowUp').catch(()=>use(me,'찰칵이에게','ArrowUp'));await me.waitForFunction(()=>document.querySelectorAll('#photoBook .pbPic canvas').length===4);await shot('keeper-'+n)
  assert.match(await me.textContent('#photoBook'),/예진|박꾸익/);assert.equal(await me.textContent('#photoBook nav [aria-current=true]'),'우리 단체')
 }
 const head=()=>me.textContent('#photoBook h2'),drawn=()=>me.waitForSelector('#photoBook .pbLeaf canvas')
 await counter(0)
 await me.click('#photoBook .pbPeople button >> nth=2');await me.waitForFunction(()=>document.querySelectorAll('#photoBook .pbPic canvas').length===1);await shot('one-friend')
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
