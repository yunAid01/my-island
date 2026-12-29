import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {pause,until} from './browser-login.mjs'

// Timing and counts only. No requests, identities, credentials or poses.
export async function observeLoad(p){
 const net=p.metrics={grants:0,snapshots:0,failed:0,slowestMs:0}
 p.page.on('requestfailed',req=>{if(req.url().endsWith('/api/world'))net.failed++})
 p.page.on('requestfinished',req=>{
  if(!req.url().endsWith('/api/world')||req.method()!=='POST')return
  const op=req.postDataJSON()?.op
  if(op==='account-peers')net.snapshots++
  else if(op==='account-realtime')net.grants++
  else return
  net.slowestMs=Math.max(net.slowestMs,Math.ceil(req.timing().responseEnd))
 })
 await p.page.evaluate(()=>{
  let last=performance.now(),worst=0
  document.addEventListener('webglcontextlost',()=>{document.body.dataset.contextLost='1'},true)
  setInterval(()=>{
   const now=performance.now(),delay=Math.round(now-last-250)
   if(delay>worst){worst=delay;document.body.dataset.stallMs=String(delay)}
   last=now
  },250)
 })
}
export async function reportLoad(pages,stage){
 const samples=await Promise.all(pages.map(async p=>({
  ...p.metrics,rendered:!p.control,renewed:p.renewals,
  stallMs:Number(await p.page.locator('body').getAttribute('data-stall-ms',{timeout:2500}).catch(()=>-1))
 })))
 console.log(stage,'timing',JSON.stringify(samples))
}

export async function capture(page,path,diagnostic=false){
 for(let i=0;i<3;i++){
  const png=await page.screenshot({timeout:13000})
  // Keep only genuine game frames. A DOM overlay on a blank canvas fails.
  const drawn=diagnostic||await page.evaluate(async bytes=>{
   const bitmap=await createImageBitmap(new Blob([Uint8Array.from(atob(bytes),v=>v.charCodeAt(0))]))
   const ctx=new OffscreenCanvas(64,64).getContext('2d')
   ctx.drawImage(bitmap,bitmap.width/2-70,bitmap.height/2-70,140,140,0,0,64,64)
   bitmap.close()
   return new Set(new Uint32Array(ctx.getImageData(0,0,64,64).data.buffer)).size>48
  },png.toString('base64'))
  if(drawn)return writeFile(path,png)
  await pause(1500)
 }
 throw Error('Blank frame')
}
export async function frame(p){
 const start=p.page.viewportSize().width*.68,mouse=p.page.mouse
 await mouse.move(start,210);await mouse.down()
 await mouse.move(start-202,296,{steps:5});await mouse.up()
}
export async function enterGroup(pages,lean){
 const rendered=p=>p.page.locator('#game:not([hidden]) canvas#view').waitFor({timeout:85000})
 if(lean){
  const [player,...others]=pages
  await player.enter();await rendered(player)
  await Promise.all(others.map(async p=>{
   p.control=true
   await p.enter()
   await p.page.locator('body[data-lean-peer="1"]').waitFor({state:'attached',timeout:30000})
   assert.equal(await p.page.locator('#game:not([hidden]) canvas#view').count(),0)
  }))
 }else{
  await Promise.all(pages.map(async(p,i)=>{await pause(i*9000);await p.enter();await rendered(p)}))
 }
 await until(async()=> (await Promise.all(pages.map(p=>groupReady(p,pages.length)))).every(Boolean),24000)
}
export async function groupReady(p,n){
 const seen=p.control?await p.page.locator('body').getAttribute('data-lean-count'):
  await p.page.locator('#linkState').getAttribute('data-drawn')
 return +seen===n&&p.reads.some(s=>s.length===n-1)
}
export const strikeButton=p=>p.control?p.page.locator('[data-lean-strike]'):p.page.locator('#use').filter({hasText:'공격'})
export async function strike(p,errors){
 const point=strikeButton(p),before=p.acks.length
 if(!p.control)await p.page.evaluate(()=>document.body.setAttribute('data-focus-swing',''))
 for(let swing=0;swing<(p.control?1:3)&&p.batches===before;swing++){
  if(!p.control)await p.page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true)))))
  await point.click({timeout:6000})
  await until(()=>p.batches>before||errors.length||p.denied.length,2200).catch(()=>{})
  if(p.denied.length||errors.length)throw Error('Stopped')
 }
 if(!p.control)await p.page.evaluate(()=>document.body.removeAttribute('data-focus-swing'))
 assert.equal(p.batches,before+1)
 await until(()=>p.acks.length>before,6000)
 assert.equal(p.acks.length,before+1)
}
