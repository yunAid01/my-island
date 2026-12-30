import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir,copyFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {strict as a} from 'node:assert'
const out=resolve('.local-only/gear-dungeon')
await mkdir(out,{recursive:true})
await build({entryPoints:['tools/pilots/gear-dungeon/page.ts'],bundle:true,format:'iife',outfile:resolve(out,'page.js')})
await copyFile('tools/pilots/gear-dungeon/index.html',resolve(out,'index.html'))
let browser
try{
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']})
 const p=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL(resolve(out,'index.html')).href);await p.locator('#stage canvas').waitFor()
 await p.locator('#unlock').click();await p.locator('#craft').click();await p.locator('#equip').click()
 a.match(await p.locator('#status').textContent(),/장착 중/)
 await p.screenshot({path:resolve(out,'gear-moon.png')})
 await p.selectOption('#island','ice');await p.selectOption('#kind','spear');await p.locator('#compare').click()
 await p.screenshot({path:resolve(out,'tiers-ice.png')})
 const metrics={tierGallery:await p.evaluate(()=>window.pilotQA.stats())}
 await p.evaluate(()=>window.pilotQA.inspect())
 for(const side of ['front','back','left','right','top','bottom']){
  await p.evaluate(side=>window.pilotQA.view(side),side)
  await p.locator('#stage canvas').screenshot({path:resolve(out,'gear-view-'+side+'.png')})
 }
 metrics.isolatedGear=await p.evaluate(()=>window.pilotQA.stats())
 await p.selectOption('#island','lava');await p.locator('#dungeon').click();await p.selectOption('#players','2')
 const go=async id=>p.locator('[data-node="'+id+'"]').click()
 await go('fork');await go('sun');await p.locator('#solve').click()
 await p.selectOption('#actor','b');await go('fork');await go('moon');await p.locator('#solve').click();await go('secret');await p.locator('#solve').click()
 await p.selectOption('#actor','a');await go('gate');await go('boss')
 await p.locator('#wait').click();await p.locator('#step').click();await p.locator('#light').click();await go('exit')
 a.match(await p.locator('#cue').textContent(),/탐험 완료/)
 await p.screenshot({path:resolve(out,'lava-complete.png')})
 const frames=[]
 for(const [id,name] of [['lava','용암섬'],['sky','하늘섬'],['ice','얼음섬'],['amazon','아마존섬'],['deep','심해섬'],['desert','사막섬'],['squirrel','다람쥐섬'],['moon','달나라섬']]){
  await p.selectOption('#island',id);await p.locator('#restart').click()
  const png=await p.locator('#stage canvas').screenshot({path:resolve(out,'dungeon-'+id+'.png')})
  frames.push({name,png:png.toString('base64')});metrics[id]=await p.evaluate(()=>window.pilotQA.stats())
 }
 const montage=await p.evaluate(async frames=>{
  const c=document.createElement('canvas');c.width=1800;c.height=1400;const ctx=c.getContext('2d')
  ctx.fillStyle='#f7f2df';ctx.fillRect(0,0,c.width,c.height);ctx.font='bold 21px sans-serif'
  for(const [i,frame] of frames.entries()){const img=new Image();img.src='data:image/png;base64,'+frame.png;await img.decode();const x=(i%2)*900,y=Math.floor(i/2)*350;ctx.fillStyle='#46554b';ctx.fillText(frame.name,x+17,y+28);const scale=Math.min(890/img.width,308/img.height);ctx.drawImage(img,x+(900-img.width*scale)/2,y+36,img.width*scale,img.height*scale)}
  return c.toDataURL('image/png').split(',')[1]
 },frames)
 await writeFile(resolve(out,'dungeon-montage.png'),Buffer.from(montage,'base64'))
 for(const side of ['front','back','left','right','top','bottom']){
  await p.evaluate(side=>window.pilotQA.view(side),side)
  await p.locator('#stage canvas').screenshot({path:resolve(out,'dungeon-view-'+side+'.png')})
 }
 await writeFile(resolve(out,'metrics.json'),JSON.stringify(metrics,null,2))
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(250);await p.screenshot({path:resolve(out,'mobile.png'),fullPage:true})
 a.deepEqual(errors,[]);console.log('Actual Chrome pilot: gear craft/equip + tier gallery, 2-member shared clues / 3 pattern responses / exit, eight dungeon captures, mobile pass')
}finally{await browser?.close()}
