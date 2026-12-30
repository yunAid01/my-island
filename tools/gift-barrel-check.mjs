import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import game from '../api/game.js'
import profile from '../api/profile.js'
import garden from '../api/garden.js'
import {settlement} from '../src/world/land/settlement.ts'
// Two people, two screen sizes, one fish tub: a real gift travels through the real
// save API (kept in memory here) and is still there after both come back.
process.env.ISLAND_PASS=randomUUID()
process.env.ISLAND_SAVE_PREVIEW_KEY=randomUUID().replaceAll('-','').repeat(2)
process.env.VERCEL_ENV='test'
const tub=[-12,24,0],good='귤빛돔',field=settlement(null)
const save=(role,home,fish)=>({version:1,role,home:{...settlement(null),...home},fish,gifts:[],tool:'',spot:{zone:'home',seed:0,x:role?-10.6:-13.4,z:25.2,yaw:Math.PI}})
const rows=new Map([
 [0,{revision:1,state:save(0,{decor:[['fishtub',...tub],['cropbarrel',-16,24,1]],stock:[0,0,0,0]},{})}],
 [1,{revision:1,state:save(1,{stock:[0,7,0,0]},{[good]:{count:3,total:3,best:14}})}]
])
let gardenRev=0
globalThis.fetch=async(url,opts)=>{
 const {player,expected_revision,new_state,command}=JSON.parse(opts.body)
 if(String(url).endsWith('/rpc/island_garden_v1')){
  if(command.op==='seed'&&!gardenRev){field.plots=command.plots;gardenRev++}
  return Response.json({revision:gardenRev,now:Date.now(),plots:gardenRev?field.plots:null,changed:false,receipts:[0,0,0]})
 }
 const row=rows.get(player)??{revision:0,state:null}
 if(expected_revision===null)return Response.json(row)
 if(expected_revision!==row.revision)return Response.json({conflict:true})
 rows.set(player,{revision:row.revision+1,state:new_state})
 return Response.json({revision:row.revision+1})
}
const server=createServer(async(req,res)=>{
 const handler={'/api/game':game,'/api/profile':profile,'/api/garden':garden}[req.url]
 if(handler){let body='';for await(const part of req)body+=part;req.body=body;res.status=n=>{res.statusCode=n;return res};return handler(req,res)}
 res.setHeader('Content-Type','text/html');res.end(await readFile('dist/index.html'))
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
await mkdir('.local-only',{recursive:true})
const base='http://127.0.0.1:'+server.address().port,errors=[]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
async function enter(role){
 const phone=role===1,context=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1280,height:720},hasTouch:phone}),page=await context.newPage()
 page.setDefaultTimeout(60000)
 page.on('pageerror',e=>errors.push(role+' '+e.message))
 await page.addInitScript(()=>localStorage.setItem('kkuik.graphics-quality.v1','low'))
 await page.route('**/*',r=>/^blob:/.test(r.request().url())||r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.routeWebSocket('**',ws=>ws.onMessage(raw=>{const m=JSON.parse(raw);if(m.event==='phx_join'||m.event==='heartbeat')ws.send(JSON.stringify({event:'phx_reply',topic:m.topic,ref:m.ref,payload:{status:'ok'}}))}))
 await page.goto(base);await page.fill('#pass',process.env.ISLAND_PASS);await page.click('#login button[type=submit]')
 await page.selectOption('#mode',String(role));await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:120000})
 const shot=name=>page.screenshot({path:'.local-only/gift-'+name+'.png'})
 const open=async()=>{
  await page.waitForFunction(()=>{const u=document.querySelector('#use');return !u.hidden&&u.textContent.includes('물고기 통 열기')})
  await page.click('#use');await page.waitForSelector('#giftMenu[open]')
 }
 const says=text=>page.waitForFunction(text=>document.querySelector('#giftMenu output').textContent.includes(text),text)
 const fits=()=>page.evaluate(()=>{const d=document.querySelector('#giftMenu'),b=d.getBoundingClientRect();const box=q=>d.querySelector(q).getBoundingClientRect(),top=box('.top'),inside=box('[data-side=in]'),bag=box('[data-side=bag]'),bar=box('.bar');if(top.bottom>inside.top||Math.max(inside.bottom,bag.bottom)>bar.top||inside.right>bag.left&&inside.bottom>bag.top||bar.width<b.width*.85)return false;return b.left>=0&&b.right<=innerWidth&&b.top>=0&&b.bottom<=innerHeight&&[...d.querySelectorAll('button')].every(e=>{const r=e.getBoundingClientRect(),s=e.closest('.shelf');return s||r.right<=b.right&&r.bottom<=b.bottom})})
 return {page,context,shot,open,says,fits}
}
try{
 const owner=await enter(0);await owner.open();await owner.says('물고기');await owner.shot('empty-1280');assert.ok(await owner.fits())
 await owner.page.click('#giftMenu [data-close]')
 const friend=await enter(1);await friend.open()
 await friend.page.click('#giftMenu [data-good="fish:'+good+'"]');await friend.page.click('#giftMenu [data-more]');await friend.shot('choose-390');assert.ok(await friend.fits())
 await friend.page.click('#giftMenu [data-put]');await friend.says('2개를 선물로 넣었어');await friend.shot('put-390')
 assert.match(await friend.page.textContent('#giftMenu [data-good="fish:'+good+'"]'),/1개 있어/)
 await friend.context.close()
 await owner.open();await owner.page.waitForFunction(()=>document.querySelector('#giftMenu [data-side=in] .shelf>div'));await owner.shot('gift-1280')
 assert.match(await owner.page.textContent('#giftMenu [data-side=in] .shelf'),/귤빛돔 × 2박꾸익의 선물/)
 await owner.page.click('#giftMenu [data-close]');await owner.page.waitForTimeout(600);await owner.shot('island-1280')
 await owner.open();await owner.page.click('#giftMenu [data-side=in] .shelf>div button');await owner.says('가방에 넣었어');await owner.shot('taken-1280')
 await owner.context.close()
 // Both come back on fresh devices: nothing copied, nothing lost.
 for(const [role,held] of [[0,2],[1,1]]){
  const again=await enter(role);await again.open()
  assert.match(await again.page.textContent('#giftMenu [data-good="fish:'+good+'"]'),new RegExp(held+'개 있어'))
  assert.equal(await again.page.locator('#giftMenu [data-side=in] .shelf>div').count(),0)
  await again.context.close()
 }
 assert.deepEqual(errors,[]);console.log('PASS gift barrel: put on a phone, taken on a PC, both kept after returning')
}finally{await browser.close();server.close()}
