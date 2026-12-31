import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir,readFile} from 'node:fs/promises'
// Follows 보따 through their schedule, talks with one of them and listens in.
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {landscape} from './src/render/land/land.ts'
 import {span,rise} from './src/world/harbor/harbor.ts'
 import {neighbors} from './src/render/residents/neighbors.ts'
 import {uiFeel} from './src/render/hud/ui-feel.ts'
 import {talkReady} from './src/render/travel/travel-talk-now.ts'
 import {bottaLife,bottaMeetings} from './src/world/residents/botta/botta-day.ts'
 const scene=new T.Scene();scene.background=new T.Color(0xbfe3ee)
 const world=new T.Scene();scene.add(world);landscape(world,'home',0);world.scale.set(span,rise,span)
 scene.add(new T.HemisphereLight(0xfffbf0,0x8fae78,2.1));const sun=new T.DirectionalLight(0xffeccc,2.6);sun.castShadow=true
 sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16});scene.add(sun,sun.target)
 uiFeel?.()
 const cast=neighbors(scene,null,()=>{},()=>undefined,()=>{})
 const lens=new T.PerspectiveCamera(42,innerWidth/innerHeight,.1,220),player=new T.Vector3(39,0,24)
 const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});gl.setSize(innerWidth,innerHeight);gl.shadowMap.enabled=true;gl.domElement.style.cssText='position:fixed;inset:0'
 document.body.append(gl.domElement)
 let t=0,day=0,action
 // The day only runs forward and waits while somebody is talking, as in the game.
 const run=dt=>{if(!cast.open())day+=dt;action=cast.tick(t+=dt,player,true)}
 window.at=(seconds,x,z)=>{player.set(x,0,z);if(seconds-1.6>day)run(seconds-1.6-day);while(day<seconds)run(.04);return action?.label??''}
 window.step=n=>{for(let i=0;i<n;i++)run(.04)}
 window.ready=talkReady;window.act=()=>action.run()
 window.where=(i,s)=>bottaLife(i,s);window.groups=s=>bottaMeetings(s);window.isOpen=()=>cast.open()
 window.shoot=(from,to)=>{const s=cast.shot()
  if(s&&!from){const a=Math.atan2(s.view.x,s.view.z),r=Math.max(6.65,6.25/lens.aspect)*('wide' in s?1.12:1)+(s.groupShot?Math.max(7.4,7.55/lens.aspect)*.5:0);lens.position.set(s.point.x+Math.sin(a)*r,.76+.36*r,s.point.z+Math.cos(a)*r);lens.lookAt(s.point.x,.76,s.point.z)}
  else{lens.position.set(...from);lens.lookAt(...to)}
  sun.target.position.set(39,0,20);sun.position.set(28,22,38);sun.target.updateMatrixWorld()
  gl.render(scene,lens)}
`,loader:'ts',resolveDir:process.cwd()},bundle:true,format:'iife',write:false})
const css=(await readFile('web/index.html','utf8')).match(/<style[^>]*>([\s\S]*?)<\/style>/)?.[1]??''
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
await mkdir('.local-only',{recursive:true})
try{
 const open=async(width,height)=>{
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  // A real address, so that what was heard is remembered between lines.
  await page.route('http://botta.test/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:'<style>'+css+'</style><body><div id="game"></div></body>'}))
  await page.goto('http://botta.test/');await page.addScriptTag({content:outputFiles[0].text})
  await page.evaluate(()=>window.ready())
  return {page,errors}
 }
 const acts=async()=>{
  // One close look at every kind of moment.
  const {page,errors}=await open(720,420),seen=new Set()
  for(let s=0;s<1200;s+=1){
   const list=await page.evaluate(s=>[0,1,2,3].map(i=>window.where(i,s)),s)
   const i=list.findIndex((p,i)=>!p.moving&&p.kind!=='stall'&&!seen.has(i+p.kind))
   if(i<0||s%100<4&&s<4)continue
   const p=list[i],later=await page.evaluate(([i,s])=>window.where(i,s),[i,s+1.7])
   if(later.kind!==p.kind||later.moving)continue
   for(const [j,q] of list.entries())if(!q.moving&&Math.hypot(q.x-p.x,q.z-p.z)<3)seen.add(j+q.kind)
   await page.evaluate(([s,x,z])=>{window.at(s,39,26.5);window.shoot([x+.9,2.9,z+7.6],[x,1.1,z])},[s+1.7,p.x+(p.z>19?(i%2?-1.36:1.36):0),p.z])
   await page.screenshot({path:'.local-only/botta-act-'+String(Math.round(s)).padStart(4,'0')+'-'+i+p.kind+'.png'})
  }
  assert.deepEqual(errors,[]);assert.ok(seen.size>=45,[...seen].join());console.log('PASS '+seen.size+' moments',[...seen].join(' '))
 }
 const talk=async(width,height)=>{
  const {page,errors}=await open(width,height)
  const shot=name=>page.screenshot({path:'.local-only/botta-'+name+'-'+width+'.png'})
  const inside=async(root,parts)=>{for(const part of parts)for(const b of await page.locator(root+' '+part).all()){const r=await b.boundingBox();assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=width&&r.y+r.height<=height,part+' '+JSON.stringify(r))}}
  const words=async root=>page.innerText(root+' p .said')
  const p=await page.evaluate(()=>window.where(0,20))
  assert.match(await page.evaluate(([x,z])=>window.at(20,x,z),[p.x,p.z+2.2]),/인사하기/)
  await page.evaluate(()=>{window.act();window.step(20);window.shoot()});await page.waitForTimeout(900);await shot('hello')
  await page.click('#bottaVisit .picks button:has-text("운동부터")')
  assert.match(await words('#bottaVisit'),/아령/)
  await page.evaluate(()=>{window.step(20);window.shoot()});await page.waitForSelector('#bottaTitle:has-text("김호빈")',{timeout:9000})
  await page.waitForTimeout(500);await page.evaluate(()=>{window.step(25);window.shoot()});await shot('echo')
  await inside('#bottaVisit',['h2','p','.picks button','.turns button','.clapper button'])
  const echo=await words('#bottaVisit');await page.click('#bottaVisit .turns button:first-child')
  assert.match(await words('#bottaVisit'),/아령/);await page.keyboard.press('ArrowRight');await page.keyboard.press('Space');assert.equal(await words('#bottaVisit'),echo)
  // From the last line there is always another story and new questions.
  const heard=new Set([echo]),asked=new Set()
  for(let i=0;i<14;i++){
   await page.evaluate(()=>{const b=document.querySelectorAll('#bottaVisit .turns button')[1];const n=document.querySelector('#bottaVisit p').dataset.line;b.click();if(document.querySelector('#bottaVisit p').dataset.line===n)b.click()})
   heard.add(await words('#bottaVisit'));for(const q of await page.locator('#bottaVisit .picks button').allInnerTexts())asked.add(q)
  }
  assert.ok(heard.size>=12&&asked.size>=8,heard.size+' lines, '+asked.size+' questions')
  await page.waitForTimeout(1500);await page.evaluate(()=>{window.step(20);window.shoot()});await shot('story')
  await inside('#bottaVisit',['h2','p','.picks button','.turns button'])
  await page.keyboard.press('Escape');await page.waitForFunction(()=>!window.isOpen())
  // Listen in on a pair, then on all four.
  for(const [name,from,count] of [['pair',100,2],['four',300,4]]){
   // A resident from elsewhere may be chatting at the same spot and is heard first,
   // so go on to the next meeting of this size until its own prompt shows.
   let g,s,label='',after=from
   for(let i=0;i<6&&!(count>2?/외 둘 /:/ · .* 대화/).test(label);i++){
    [g,s]=await page.evaluate(([from,count])=>{for(let s=from;s<from+900;s++){const g=window.groups(s).find(g=>g.members.length===count);if(g&&window.groups(s+3).some(k=>k.members.join()===g.members.join()))return [g,s+2]}},[after,count])
    label=await page.evaluate(([s,x,z])=>window.at(s,x,z),[s,g.x+.3,g.z+2.4]);after=s+100
   }
   assert.match(label,count>2?/외 둘 대화 살짝 엿듣기/:/ · .* 대화 살짝 엿듣기/)
   await page.evaluate(()=>{window.act();window.step(20);window.shoot()});await page.waitForTimeout(1600);await page.evaluate(()=>{window.step(8);window.shoot()});await shot(name)
   await inside('#earTalk',['#earName','p','.pages button'])
   await page.keyboard.press('Space');await page.keyboard.press('Space');assert.match(await page.innerText('#earTalk .turn'),/^2 \//)
   await page.focus('#earTalk .back');await page.keyboard.press('Space');assert.match(await page.innerText('#earTalk .turn'),/^1 \//)
   await page.click('#earTalk .away');assert.equal(await page.evaluate(()=>window.isOpen()),false)
   assert.doesNotMatch(await page.evaluate(([s,x,z])=>window.at(s+.5,x,z),[s,g.x+.3,g.z+2.4]),/엿듣기/)
  }
  assert.deepEqual(errors,[]);console.log('PASS '+width+'x'+height+' greeting, pages, questions, pair and four')
 }
 const results=await Promise.allSettled([acts(),talk(1280,800),talk(390,844),talk(844,390)])
 for(const r of results)if(r.status==='rejected'){console.error(r.reason);process.exitCode=1}
}finally{await browser.close()}
