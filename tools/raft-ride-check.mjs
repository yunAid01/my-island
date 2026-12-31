import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {resolve} from 'node:path'

// Rides the raft of 아마존섬 in the real game: waits at the landing, steps on deck,
// goes along with the pets, walks about under way and gets off on the other side.
//   npm run build && node tools/raft-ride-check.mjs [width height]
const [width=1280,height=720]=process.argv.slice(2).map(Number)
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8'),loop='renderer.setAnimationLoop(frame)'
const hook=`
 window.raft={
  go(side){const l=raftLandings(0)[side];tour.resume({zone:'amazon',seed:0,x:l.goal.x,z:l.goal.z,yaw:Math.PI/2,route:2});reset()},
  put(x,z){const p=players[active].root;p.position.set(x,walkingGround('amazon',0,x,z)??0,z);reset()},
  board(){const r=raftAt(0,0,islandSeconds(clock.elapsedTime,islandNow()));const p=fromDeck(r,{x:.2,z:-.3});window.raft.put(p.x,p.z)},
  state(){
   const s=islandSeconds(clock.elapsedTime,islandNow()),p=players[active].root,on=aboardNow(p.position)
   return {zone:tour.trip.where(),x:p.position.x,y:p.position.y,z:p.position.z,on:on&&onDeck(on,p.position),speed:on?.speed,round:raftRound(0,0,s),ground:walkingGround('amazon',0,p.position.x,p.position.z),
    pets:teams[active].pets.filter(q=>q.root.visible).map(q=>on&&onDeck(on,q.root.position)),label:label.textContent,model:!!scene.getObjectByName('river-raft'),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}
  }
 };
 ${loop}`
assert(src.includes(loop))
const compiled=await build({stdin:{contents:"import {aboardNow,fromDeck,onDeck,raftAt,raftLandings,raftRound} from './world/expedition/raft.ts';\n"+src.replace(loop,hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const bundle=compiled.outputFiles[0].text
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){const choose=req.headers['x-island-role']==='choose';res.setHeader('Content-Type',choose?'application/json':'text/plain');res.end(choose?JSON.stringify({group:'owners'}):bundle)}
 else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port
await mkdir('.local-only',{recursive:true})
let browser
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 const page=await browser.newPage({viewport:{width,height}}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 // The clock can be moved on, as if the page had slept for a while.
 await page.addInitScript(()=>{const now=Date.now.bind(Date);window.ahead=0;Date.now=()=>now()+window.ahead*1000})
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.goto(base);await page.fill('#pass','qa-only')
 await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:90000})
 const read=()=>page.evaluate(()=>window.raft.state()),skip=s=>page.evaluate(s=>{window.ahead+=s},s),shot=name=>page.screenshot({path:'.local-only/raft-'+name+'-'+width+'.png'})
 const until=async(ok,what)=>{for(let i=0;i<80;i++){const s=await read();if(ok(s))return s;await page.waitForTimeout(250)}throw Error(what+' '+JSON.stringify(await read()))}
 await page.evaluate(()=>window.raft.go(0));await until(s=>s.zone==='amazon'&&s.model,'on the island with a raft drawn')
 let s=await read()
 // On until the first raft lies at the near landing with most of its wait to go.
 await skip(s.round.from===0?(s.round.wait>8?0:s.round.left+93+7):s.round.left+2)
 s=await until(s=>s.round.from===0&&s.round.wait>3,'berthed')
 assert.match(s.label,/뗏목 타는 곳/);await shot('landing')
 await page.evaluate(()=>window.raft.board());s=await until(s=>s.on&&s.pets.every(p=>p&&Math.abs(p.x)<1.9&&Math.abs(p.z)<2.7),'everybody on deck')
 const from={x:s.x,z:s.z,on:s.on}
 await skip(Math.max(0,s.round.wait)+16)
 s=await until(s=>s.speed>2,'under way');await page.waitForTimeout(1500);s=await read()
 assert.ok(s.on&&Math.hypot(s.on.x-from.on.x,s.on.z-from.on.z)<.35,'kept the same plank '+JSON.stringify([from.on,s.on]))
 assert.ok(Math.hypot(s.x-from.x,s.z-from.z)>15);assert.match(s.label,/초 뒤 건너편 도착/);await shot('river')
 // Walking about on deck never leads overboard.
 for(const key of ['ArrowUp','ArrowLeft','ArrowDown','ArrowRight']){await page.keyboard.down(key);await page.waitForTimeout(1300);await page.keyboard.up(key);const q=await read();assert.ok(q.on&&q.ground!==null,key+' '+JSON.stringify(q))}
 await skip((await read()).round.left/2-4);await page.waitForTimeout(1500);assert.ok((await read()).on);await shot('bridge')
 await skip((await read()).round.left+2);s=await until(s=>s.round.from===1&&s.round.wait>0,'across');await page.waitForTimeout(800);await shot('across')
 assert.ok(s.on);const end=await read();console.log('PASS raft ride '+width,JSON.stringify({calls:end.calls,triangles:end.triangles,label:end.label}))
 assert.deepEqual(errors,[])
}finally{await browser?.close();server.close()}
