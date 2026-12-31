import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir,readFile} from 'node:fs/promises'
// Drives the five neighbours through their shared schedule and listens in on them.
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {landscape} from './src/render/land/land.ts'
 import {landmarks} from './src/render/quests/landmarks.ts'
 import {span,rise} from './src/world/harbor/harbor.ts'
 import {pier} from './src/render/sea/pier.ts'
 import {fishingPool} from './src/render/sea/pond.ts'
 import {village} from './src/render/plaza/village.ts'
 import {neighbors} from './src/render/residents/neighbors.ts'
 import {uiFeel} from './src/render/hud/ui-feel.ts'
 import {talkReady} from './src/render/travel/travel-talk-now.ts'
 import {residentLife,gathering} from './src/world/residents/life/resident-life.ts'
 const scene=new T.Scene();scene.background=new T.Color(0xbfe3ee)
 const world=new T.Scene();scene.add(world);landscape(world,'home',0);landmarks(world,'home',0);pier(world,'home',0);const ripple=fishingPool(world,'home',0);world.scale.set(span,rise,span)
 scene.add(new T.HemisphereLight(0xfffbf0,0x8fae78,2.1));const sun=new T.DirectionalLight(0xffeccc,2.6);sun.position.set(-14,24,16);sun.castShadow=true
 sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22});scene.add(sun,sun.target)
 village(world);uiFeel?.()
 const cast=neighbors(scene,null,()=>{},()=>undefined,()=>{})
 const lens=new T.PerspectiveCamera(42,innerWidth/innerHeight,.1,220),player=new T.Vector3(0,0,9)
 const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});gl.setSize(innerWidth,innerHeight);gl.shadowMap.enabled=true;gl.domElement.style.cssText='position:fixed;inset:0'
 document.body.append(gl.domElement)
 let t=0,action
 window.at=(seconds,x,z)=>{player.set(x,0,z);t=seconds-1.6;for(let i=0;i<40;i++){t+=.04;action=cast.tick(t,player,true)};return action?.label??''}
 window.step=n=>{for(let i=0;i<n;i++){t+=.04;action=cast.tick(t,player,true)}}
 window.ready=talkReady;window.act=()=>action.run()
 window.where=(i,s)=>residentLife(i,s);window.groups=s=>gathering(s)
 window.shoot=(from,to)=>{ripple(t);const s=cast.shot()
  if(s&&!from){const a=Math.atan2(s.view.x,s.view.z),r=Math.max(6.65,6.25/lens.aspect)*1.12;lens.position.set(s.point.x+Math.sin(a)*r,s.point.y+.76+.36*r,s.point.z+Math.cos(a)*r);lens.lookAt(s.point.x,s.point.y+.76,s.point.z)}
  else{lens.position.set(...from);lens.lookAt(...to)}
  sun.target.position.set(player.x,0,player.z);sun.position.set(player.x-14,24,player.z+16);sun.target.updateMatrixWorld()
  gl.render(scene,lens)}
`,loader:'ts',resolveDir:process.cwd()},bundle:true,format:'iife',write:false})
const css=(await readFile('web/index.html','utf8')).match(/<style[^>]*>([\s\S]*?)<\/style>/)?.[1]??''
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
await mkdir('.local-only',{recursive:true})
try{
 await Promise.all([[1280,800],[390,844],[844,390]].map(async([width,height])=>{
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.setContent('<style>'+css+'</style><body><div id="game"></div></body>');await page.addScriptTag({content:outputFiles[0].text})
  await page.evaluate(()=>window.ready())
  const shot=name=>page.screenshot({path:'.local-only/resident-'+name+'-'+width+'.png'})
  if(height<500){
   // A phone on its side: the whole drop and every button stay on screen.
   const p=await page.evaluate(()=>window.where(4,190));await page.evaluate(p=>{window.at(290,0,0)},p)
   const [g]=await page.evaluate(()=>window.groups(290));await page.evaluate(g=>{window.at(290,g.x+1.6,g.z+3.4);window.act();window.step(12);window.shoot()},g);await page.waitForTimeout(1500)
   await page.evaluate(()=>{window.step(6);window.shoot()});await shot('listen')
   for(const part of ['#earName','#earTalk p','.back','.away','.on']){const b=await page.locator(part.startsWith('#')?part:'#earTalk '+part).boundingBox();assert.ok(b&&b.x>=0&&b.y>=0&&b.x+b.width<=width&&b.y+b.height<=height,part)}
   await page.keyboard.press('Space');await page.keyboard.press('Space');assert.match(await page.innerText('#earTalk .turn'),/^2 \//)
   await page.keyboard.press('ArrowLeft');await page.keyboard.press('ArrowLeft');await page.keyboard.press('Space');assert.match(await page.innerText('#earTalk .turn'),/^1 \//)
   const q=await page.evaluate(()=>{document.getElementById('earTalk').close();window.step(4);const q=window.where(4,190);return window.at(190,q.x+1.2,q.z+1.6)});assert.match(q,/혜린/)
   await page.evaluate(()=>{window.act();window.step(12);window.shoot()});await page.waitForTimeout(1200);await shot('greet')
   assert.deepEqual(errors,[]);console.log('PASS '+width+'x'+height+' landscape talk fits and turns by keyboard');await page.close();return
  }
  // Two friends met on the lawn (third cycle).
  const [pair]=await page.evaluate(()=>window.groups(2*120+50))
  assert.deepEqual([...pair.members].sort(),[0,1])
  const label=await page.evaluate(([x,z])=>window.at(290,x+1.6,z+3.4),[pair.x,pair.z])
  assert.match(label,/경민 · 수빈 대화 살짝 엿듣기/)
  await page.evaluate(([x,z])=>window.shoot([x+3,7.5,z+13],[x,1,z]),[pair.x,pair.z]);await shot('meet')
  await page.evaluate(()=>{window.act();window.step(12);window.shoot()});await page.waitForTimeout(1900)
  await page.evaluate(()=>{window.step(6);window.shoot()});await shot('listen')
  assert.ok(await page.locator('#earTalk[open]').count())
  // Turn forward, back to reread, and forward again.
  const words=()=>page.locator('#earTalk p').getAttribute('aria-label').then(async a=>a??await page.innerText('#earTalk p'))
  assert.ok(await page.locator('#earTalk .back').isDisabled())
  const opening=await words();await page.locator('#earTalk .on').click();await page.waitForTimeout(60)
  assert.match(await page.innerText('#earTalk .turn'),/^2 \//);assert.notEqual(await words(),opening)
  await page.locator('#earTalk .back').click();assert.equal(await words(),opening);assert.match(await page.innerText('#earTalk .turn'),/^1 \//)
  const first=await page.innerText('#earName');let turns=0,names=new Set([first])
  while(await page.locator('#earTalk[open]').count()&&turns++<40){names.add(await page.innerText('#earName'));await page.locator('#earTalk p').click({timeout:2000}).catch(()=>{})}
  assert.equal(names.size,2);assert.ok(turns>4&&turns<40)
  await page.evaluate(()=>window.step(4))
  // Shade, nap, lap and an ordinary greeting.
  await page.evaluate(()=>{const p=window.where(4,120+70);window.at(190,p.x+2.4,p.z+2.6);window.shoot([p.x+2.6,2.6,p.z+4.6],[p.x,.7,p.z])});await shot('nap')
  await page.evaluate(()=>{const s=4*120+15,p=window.where(1,s);window.at(s,p.x+9,p.z+9);const q=window.where(1,s);window.shoot([q.x+5,3.4,q.z+6],[q.x,.9,q.z])});await shot('run')
  const greet=await page.evaluate(()=>{const p=window.where(4,190);return window.at(190,p.x+1.2,p.z+1.6)})
  assert.match(greet,/혜린/)
  // Pond and pool outings.
  for(const [name,s,reach] of [['pond',19*120+60,4.6],['pool',18*120+150,5.6],['picnic',20*120+60,4.4]]){
   const [g]=await page.evaluate(([s,name])=>window.groups(s).filter(g=>g.place===name),[s,name]);assert.equal(g.place,name)
   const label=await page.evaluate(([s,g])=>window.at(s,g.x-2.6,g.z),[s,g]);assert.match(label,/엿듣기/)
   await page.evaluate(([g,d])=>window.shoot(g.place==='pond'?[g.x+d*1.1,2.9,g.z+d*1.1]:g.place==='picnic'?[g.x+1.2,3,g.z+d*1.25]:[g.x+d,3.2,g.z],[g.x,.4,g.z]),[g,reach]);await shot(name)
  }
  await page.evaluate(()=>{const p=window.where(4,190);window.at(190,p.x+1.2,p.z+1.6)})
  await page.evaluate(()=>{window.act();window.step(12);window.shoot()});await page.waitForTimeout(1500);await shot('greet')
  assert.deepEqual(errors,[]);console.log('PASS '+width+' friends meet, are overheard in turns, nap, run and still greet');await page.close()
 }))
}finally{await browser.close()}
