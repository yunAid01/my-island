// The free building table in the built game, on a PC and a phone: a dragged
// wall, stacking, turning, refusals, undo and a save that comes back.
// Run `npm run build` first. VIEW=390x844 checks one size.
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
const html=await readFile('dist/index.html','utf8'),bundle=await readFile('private/game.txt','utf8')
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){
  const pick=req.headers['x-island-role']==='choose'
  res.setHeader('Content-Type',pick?'application/json':'text/plain');res.end(pick?JSON.stringify({group:'owners'}):bundle)
 }else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port
await mkdir('.local-only',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
async function enter(page){
 await page.goto(base);await page.fill('#pass','isle-local');await page.click('#login button[type=submit]')
 await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:150000})
 // The pet house is found within seconds of the start and joins the table.
 await page.waitForTimeout(6000)
 await page.click('#satchel');await page.click('#openYard')
 await page.waitForSelector('#isleBuild[open]',{timeout:60000})
}
try{for(const [width,height] of process.env.VIEW?[process.env.VIEW.split('x').map(Number)]:[[1280,720],[390,844]]){
 const page=await browser.newPage({viewport:{width,height},hasTouch:width<700}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await enter(page)
 const table=page.locator('#isleBuild'),shot=async name=>{await page.waitForTimeout(1200);await page.screenshot({path:`.local-only/isle-${width}-${name}.png`})}
 const count=async()=>Number((await table.locator('.bTitle small').innerText()).split('/')[0]),note=()=>table.locator('output').innerText()
 const act=name=>table.locator('[data-act='+name+']').click(),tab=async(name,code)=>{await table.locator('nav [data-tab='+name+']').click();if(code!==undefined)await table.locator('.bStrip [data-code="'+code+'"]').click()}
 const drag=async(a,b)=>{await page.mouse.move(...a);await page.mouse.down();await page.mouse.move((a[0]+b[0])/2,(a[1]+b[1])/2,{steps:4});await page.mouse.move(...b,{steps:4});await page.mouse.up()}
 await shot('open')
 const [sx,sy]=(process.env.AT??(width<700?'120,360':'420,330')).split(',').map(Number)
 const began=await count()
 await tab('castle',7);await drag([sx,sy],[sx+width*.3,sy]);console.log(width,'wall',await count(),await note())
 assert.ok(await count()>began+1,'a drag lays a row')
 const row=await count();await shot('wall')
 await tab('castle',10);await drag([sx,sy-6],[sx+width*.3,sy-6]);console.log(width,'battlement',await count(),await note());await shot('stack')
 assert.ok(await count()>row,'battlements stand on the wall')
 await act('undo');assert.equal(await count(),row);await act('redo');assert.ok(await count()>row)
 const full=await count()
 // Let go of the brush, then carry the first wall away with what stands on it.
 await act('done');await drag([sx+14,sy-4],[sx+24,sy+height*.09]);console.log(width,'carried',await count(),await note())
 assert.equal(await count(),full,'nothing falls off a carried wall');await shot('carried')
 assert.ok(await act('right').then(()=>true));assert.equal(await count(),full)
 // Clear everything: no, by Escape and by a press outside, then yes and back.
 for(const no of [()=>act('no'),()=>page.keyboard.press('Escape'),()=>page.mouse.click(sx,sy-90)]){
  await act('reset');assert.ok(await table.locator('.bAsk').isVisible());await no();assert.ok(!await table.locator('.bAsk').isVisible());assert.equal(await count(),full)
 }
 await act('reset');await shot('ask');await act('yes');assert.equal(await count(),0);await shot('cleared')
 assert.ok(await table.locator('[data-act=reset]').isDisabled());await act('undo');assert.equal(await count(),full)
 await act('close');await shot('game')
 await page.reload();await enter(page);assert.equal(await count(),full,'the save comes back')
 for(const b of await table.locator('button:visible').all()){const x=await b.boundingBox();assert.ok(x.height>=36&&x.width>=26,'small button '+await b.innerText())}
 await page.keyboard.press('Escape');assert.equal(await table.isVisible(),false)
 assert.deepEqual(errors,[]);await page.close()
}}finally{await browser.close();server.close()}
