// The photo studio in the real game over the real SQL, all on this computer, with photos already taken and hung.
import {readFile} from 'node:fs/promises'
import {randomUUID} from 'node:crypto'
import {chromium} from 'playwright'
import {fourWorlds} from '../../src/world/accounts/four-worlds.js'
import {saveKeyHex} from '../four-worlds/scenario.mjs'
import {localIsland} from '../four-worlds/browser.mjs'
// One made-up landscape per photo, with words on it that say whose it is.
async function pictures(words){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),p=await b.newPage()
 const all=await p.evaluate(words=>words.map((t,i)=>{
  const draw=w=>{
   const k=document.createElement('canvas');k.width=w;k.height=Math.round(w*(i%5===3?1.3:.7));const g=k.getContext('2d'),h=k.height,hue=i*47%360,sky=g.createLinearGradient(0,0,0,h*.7)
   sky.addColorStop(0,`hsl(${hue} 70% 72%)`);sky.addColorStop(1,`hsl(${hue+40} 90% 90%)`);g.fillStyle=sky;g.fillRect(0,0,w,h);g.fillStyle='#fff6c8';g.beginPath();g.arc(w*(.2+i%4*.2),h*.25,w*.07,0,7);g.fill()
   for(const [x,r,l] of [[.2,.35,55],[.75,.42,48],[.45,.3,62]]){g.fillStyle=`hsl(${hue+100} 45% ${l}%)`;g.beginPath();g.arc(w*x,h*.62+w*r,w*r,0,7);g.fill()}
   g.fillStyle=`hsl(${hue+190} 55% 62%)`;g.fillRect(0,h*.84,w,h);g.fillStyle='#fff';g.font='bold '+w/9+'px sans-serif';g.fillText(t,w*.06,h*.96);return k.toDataURL('image/jpeg',.8).split(',')[1]
  }
  return {image:draw(960),thumb:draw(380)}
 }),words);await b.close();return all
}
/** `photos` lists [seat, hung] for every photo, oldest last. */
export async function studioIsland({world,seats,size,photos}){
 const island=await localIsland(),{label,members}=fourWorlds[world]
 await island.db.exec('reset role');await island.db.exec(await readFile(new URL('./schema.sql',import.meta.url),'utf8'))
 const scope=(await island.db.query('select island_four.scope_of($1) as s',[saveKeyHex])).rows[0].s,shots=await pictures(photos.map(([s],i)=>s+1+'번 '+(i+1)))
 for(const [i,s] of shots.entries())await island.db.query('insert into island_four.photos(scope,world,account,id,taken,place,image,thumb,decor,hung) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',[scope,world,members[photos[i][0]],randomUUID(),Date.now()-i*864e5,'home',s.image,s.thumb,JSON.stringify({frame:i%8,filter:0,marks:[],lines:[],words:[]}),!!photos[i][1]])
 await island.db.exec('set role anon')
 const atDoor=p=>p.route('**/api/game',async r=>{const got=await r.fetch(),body=await got.text();await r.fulfill({response:got,body:body.replace(/\{zone:"home",seed:0,x:\w+\.door\.x,z:\w+\.door\.z,yaw:0\}/,JSON.stringify({zone:'home',seed:0,x:93.4,z:101.3,yaw:0}))})})
 const pages=(await Promise.all(seats.map(s=>island.join(label,members[s],{size,fps:15,wait:120000,setup:atDoor})))).map(x=>x.p)
 /** Walks one way until the button offers what is wanted, then presses it. */
 const use=async(p,text,key)=>{if(key)await p.keyboard.down(key);try{await p.waitForFunction(l=>{const b=document.querySelector('#use');return !b.hidden&&b.textContent.includes(l)},text,{timeout:40000})}finally{if(key)await p.keyboard.up(key)}await p.evaluate(()=>document.querySelector('#use').click())}
 const walk=async(p,key,ms)=>{await p.keyboard.down(key);await p.waitForTimeout(ms);await p.keyboard.up(key)}
 for(const p of pages){await use(p,'사진관');await p.waitForFunction(()=>document.querySelector('#game').dataset.shop==='studio');await p.focus('body')}
 return {island,pages,use,walk}
}
