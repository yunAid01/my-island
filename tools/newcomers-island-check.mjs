import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir,readFile} from 'node:fs/promises'
// Goes ashore on the real islands: ten people live there, the newcomers can be
// overheard and talked to, and a phone draws only the nearest three.
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {landscape} from './src/render/land/land.ts'
 import {fishingPool} from './src/render/sea/pond.ts'
 import {landmarks} from './src/render/quests/landmarks.ts'
 import {expeditionScale} from './src/world/land/scale.ts'
 import {community,local} from './src/render/talk/community.ts'
 import {errands} from './src/render/talk/errands.ts'
 import {talkReady} from './src/render/travel/travel-talk-now.ts'
 import {newcomersDay as islandLife,crewSize} from './src/world/residents/newcomers/day.ts'
 import {crowdReady} from './src/render/residents/newcomers/arrive.ts'
 import {span,rise,ground} from './src/world/travel/journey.ts'
 import {cast} from './src/render/residents/newcomers/cast.ts'
 import {uiFeel} from './src/render/hud/ui-feel.ts'
 uiFeel?.()
 const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});gl.setSize(innerWidth,innerHeight);gl.shadowMap.enabled=true;gl.domElement.style.cssText='position:fixed;inset:0';document.body.append(gl.domElement)
 const lens=new T.PerspectiveCamera(40,innerWidth/innerHeight,.1,260),home={gear:[0,0,0],miles:0}
 const names=new Set(Object.values(cast).flat().map(p=>p.name))
 let scene,tick,day,jobs,action,t=0,id,actor
 window.ready=()=>Promise.all([talkReady(),crowdReady()])
 window.visit=next=>{
  id=next;scene=new T.Scene();scene.background=new T.Color(0xbfe3ee)
  scene.add(new T.HemisphereLight(0xfffbf0,0x8fae78,2.1));const sun=new T.DirectionalLight(0xffeccc,2.6);sun.castShadow=true;scene.add(sun,sun.target);scene.userData.sun=sun
  sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14})
  const world=new T.Scene();world.scale.set(span,rise,span);scene.add(world);const terrain=new T.Group();terrain.scale.set(expeditionScale,1,expeditionScale);world.add(terrain);landscape(terrain,id,0);landmarks(terrain,id,0);fishingPool(world,id,0)(0)
  tick=community(world,id,0);day=islandLife(id,0);actor=new T.Group()
  jobs??=errands(scene,{state:()=>home,save(){},quest:()=>undefined,spend:()=>true},()=>{},()=>0,()=>{},null,()=>id)
 }
 window.step=n=>{for(let i=0;i<n;i++){t+=.04;tick(t,actor.position);action=jobs.tick(id,0,t,actor,'hand')}return action?.label??''}
 window.meeting=()=>{for(let s=30;s<1500;s+=5){const g=day.talks(s).find(()=>true);if(g&&day.talks(s+25).some(h=>h.cycle===g.cycle&&h.members.join()===g.members.join()))return {s,members:g.members}}}
 window.moment=kind=>{for(let s=20;s<3000;s+=5)for(let i=0;i<crewSize;i++)if(day.life(i,s,false).kind===kind&&day.life(i,s+8,false).kind===kind)return {s,i}}
 window.stand=(s,i,dx,dz)=>{const p=day.life(i,s,false);t=s-1;actor.position.set(p.x+dx,ground(id,0,p.x+dx,p.z+dz)??0,p.z+dz);return window.step(28)}
 window.crew=()=>{const all=[];scene.traverse(o=>{if(o.userData.folk&&names.has(o.userData.folk))all.push(o)});return {built:all.length,shown:all.filter(o=>o.visible).length}}
 window.act=()=>action.run();window.kind=()=>local?.doing
 window.shoot=(i,r,h,turn=0)=>{const p=day.life(i,t,false),y=ground(id,0,p.x,p.z)??0,f=p.friend===undefined?undefined:day.life(p.friend,t,false),a=p.yaw+turn;let cx=p.x,cz=p.z;if(f){cx=(p.x+f.x)/2;cz=(p.z+f.z)/2}
  const q={x:cx+Math.sin(a)*r,z:cz+Math.cos(a)*r};lens.position.set(q.x,Math.max(y+h,(ground(id,0,q.x,q.z)??0)+1.2),q.z);lens.lookAt(cx,y+.9,cz);const sun=scene.userData.sun;sun.position.set(p.x-9,y+17,p.z+10);sun.target.position.set(p.x,y,p.z);sun.target.updateMatrixWorld();gl.render(scene,lens)}
`,loader:'ts',resolveDir:process.cwd()},bundle:true,format:'iife',write:false})
const css=(await readFile('web/index.html','utf8')).match(/<style[^>]*>([\s\S]*?)<\/style>/)?.[1]??''
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
await mkdir('.local-only',{recursive:true})
const islands=process.argv[2]?.split(',')??['lava','sky','ice','amazon','deep','desert','moon','squirrel']
try{
 await Promise.all([[1280,800],[390,844]].map(async([width,height])=>{
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.setContent('<style>'+css+'</style><body><div id="game"></div></body>');await page.addScriptTag({content:outputFiles[0].text})
  await page.evaluate(()=>window.ready())
  const shot=name=>page.screenshot({path:'.local-only/newcomers-'+name+'-'+width+'.png'})
  const finish=async()=>{const said=[];for(let i=0;i<60&&await page.locator('#earTalk[open]').count();i++){const text=await page.locator('#earTalk p').textContent();if(said.at(-1)!==text)said.push(text);await page.locator('#earTalk .on').click()}return said}
  // Their linked story opens first; small talk is a button at its end.
  const smallTalk=async()=>{const talk=page.locator('#earTalk button',{hasText:'이야기 나누기'});for(let i=0;i<20&&!await talk.isVisible();i++){await page.locator('#earTalk .on').click();await page.waitForTimeout(60)}await talk.click()}
  for(const id of islands){
   await page.evaluate(id=>window.visit(id),id)
   const {s,members}=await page.evaluate(()=>window.meeting())
   const label=await page.evaluate(([s,i])=>window.stand(s,i,.4,1.9),[s,members[0]])
   assert.match(label,/대화 살짝 엿듣기/,id)
   const seen=await page.evaluate(()=>window.crew());assert.ok(seen.shown>=2&&seen.shown<=(width<700?3:6),id+JSON.stringify(seen))
   await page.evaluate(()=>window.act());await page.waitForTimeout(700)
   await page.evaluate(([i,turn])=>{window.step(20);window.shoot(i,Math.max(6.4,5.2/(innerWidth/innerHeight)),2.6,turn)},[members[0],id==='deep'||id==='amazon'?-1.35:1.35]);await shot(id)
   assert.ok((await finish()).length>=3)
   const told=[]
   for(let i=0;i<2;i++){assert.match(await page.evaluate(()=>window.step(2)),/이야기 (나누기|듣기)/);await page.evaluate(()=>window.act());await smallTalk();told.push((await finish()).join())}
   assert.notEqual(told[0],told[1])
  }
  assert.deepEqual(errors,[]);console.log('PASS '+width+' '+islands.join(' '));await page.close()
 }))
}finally{await browser.close()}
