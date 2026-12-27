import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {friend} from './src/render/friends.ts'
 import {playMenu} from './src/render/play-menu.ts'
 import {hammerControls,hammerSetting} from './src/render/toy-hammer.ts'
 import {publicPose,readPose} from './src/world/pair.ts'
 import {selectGuestStorage} from './src/render/island-storage.ts'
 window.setup=role=>{
  selectGuestStorage(role)
  const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),camera=new T.PerspectiveCamera(40,innerWidth/innerHeight,.1,60)
  renderer.setSize(innerWidth,innerHeight);document.body.prepend(renderer.domElement)
  scene.background=new T.Color(0xe3f0cc)
  const sky=new T.HemisphereLight(0xfff3d5,0x9cadc5,2),sun=new T.DirectionalLight(0xffebd1,2);sun.position.set(-3,6,4);scene.add(sky,sun)
  const ground=new T.Mesh(new T.PlaneGeometry(30,30),new T.MeshStandardMaterial({color:0xbcca88}));ground.rotation.x=-Math.PI/2;scene.add(ground)
  const actors=[friend(scene,false),friend(scene,true)]
  actors[0].root.position.set(-.72,0,0);actors[1].root.position.set(.72,0,0)
  camera.position.set(0,3.7,innerWidth<600?8.8:6.8);camera.lookAt(0,1.05,0)
  let clock=10,peer=null;const none=()=>{}
  const fun=playMenu(actors,()=>role,()=>clock,()=>true,none,none,true,()=>true)
  const toy=hammerControls({players:actors,active:()=>role,now:()=>clock,button:document.querySelector('#hammer'),fun,zone:()=> 'home',seed:()=>0,riding:none,blocked:()=>false,notice:none,get:i=>i===1-role?peer:null})
  document.body.append(hammerSetting(role));window.addEventListener('keydown',e=>toy.key(e))
  window.advance=({time,packet})=>{
   clock=time;peer=packet?readPose(packet,role):null
   if(peer)actors[1-role].root.rotation.y=peer.yaw
   for(const [i,a] of actors.entries())a.animate(clock+i*.3,0,false,0)
   fun.tick(clock);const hits=toy.tick();fun.draw(clock,peer,true,clock,hits,toy.directions(),toy.pressures())
   const own=actors[role].root
   const pose=publicPose({role,zone:'home',seed:0,x:own.position.x,y:0,z:0,yaw:own.rotation.y,wave:false,...fun.packet(clock),...toy.packet()})
   const visible=(obj)=>{for(let a=obj;a;a=a.parent)if(!a.visible)return false;return true}
   const visual=actors.map(a=>({height:a.root.getObjectByName('portrait-body').scale.y,mallet:visible(a.root.getObjectByName('toy-hammer-mallet')),stars:visible(a.root.getObjectByName('toy-hammer-dizzy-stars')),tilt:a.root.getObjectByName('portrait-body').rotation.z,headX:a.root.getObjectByName('portrait-head').getWorldPosition(new T.Vector3()).x}))
   renderer.render(scene,camera)
   return {pose,visual,hits}
  }
 }
`,resolveDir:process.cwd(),loader:'ts'},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']});const pages=[],errors=[]
await mkdir('.local-only',{recursive:true})
try{
 for(const [i,viewport] of [{width:1280,height:720},{width:390,height:844}].entries()){
  const p=await browser.newPage({viewport,hasTouch:!!i});pages.push(p);p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error'&&/shader|WebGLProgram|GL_INVALID/.test(e.text()))errors.push(e.text())})
  await p.setContent('<html><meta charset="utf-8"><style>body{margin:0;font:16px sans-serif}button{position:relative;margin:4px}canvas{position:absolute;inset:0}</style><body><button id="wave">인사</button><button id="hammer">뿅망치</button></body></html>');await p.addScriptTag({content:outputFiles[0].text});await p.evaluate(i=>window.setup(i),i)
 }
 let states=await Promise.all(pages.map(p=>p.evaluate(()=>window.advance({time:10}))))
 const next=async(time)=>{states=await Promise.all(pages.map((p,i)=>p.evaluate(args=>window.advance(args),{time,packet:states[1-i].pose})))}
 await next(10.01);await pages[0].keyboard.press('KeyH');await next(10.2);await next(10.21)
 for(const s of states)assert.ok(s.visual[0].mallet,'both devices see the wind-up')
 await next(10.64);await next(10.65)
 for(const s of states){assert.ok(s.visual[0].mallet,'hammer at contact');assert.ok(s.visual[1].stars,'victim dizzy stars');assert.ok(s.visual[1].tilt<-1,'victim topples away from attacker');assert.ok(s.visual[1].headX>s.visual[0].headX+1,'no fall into attacker')}
 await pages[0].screenshot({path:'.local-only/hammer-PC.png'});await pages[1].screenshot({path:'.local-only/hammer-mobile.png'})
 await next(11.2);await next(11.3)
 assert.ok(states.every(s=>s.visual.every(v=>!v.mallet&&!v.stars)))
 await pages[0].keyboard.down('KeyH');await next(12.6)
 assert.match(await pages[0].locator('#hammer').innerText(),/최대/)
 await pages[0].keyboard.up('KeyH');await next(12.61);await next(12.62);await next(13.225);await next(13.23)
 for(const s of states)assert.ok(s.visual[1].height<.25&&s.visual[0].height===1)
 await pages[0].screenshot({path:'.local-only/squash-PC.png'});await pages[1].screenshot({path:'.local-only/squash-mobile.png'})
 await next(13.8);await next(13.9)
 assert.ok(states.every(s=>s.visual.every(v=>v.height===1)))
 await pages[1].locator('#hammerSetting').click();await next(14);await next(14.1);await pages[0].keyboard.press('KeyH');await next(14.25)
 assert.ok(states.every(s=>s.visual.every(v=>!v.mallet&&!v.stars)),'opt-out prevents swing and hit')
 await pages[1].locator('#hammerSetting').click();await next(15);await next(15.1)
 const touch=await pages[1].context().newCDPSession(pages[1])
 const b=await pages[1].locator('#hammer').boundingBox()
 const start=()=>touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+8,y:b.y+8}]})
 await start();await next(16)
 await touch.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});await next(16.1)
 assert.equal(states[1].pose.action,'')
 await start();await next(17.5)
 await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await next(17.51);await next(17.52)
 assert.equal(states[1].pose.hammerPower,100)
 await next(18.125);await next(18.13)
 assert.ok(states.every(s=>s.visual[0].height<.25))
 assert.deepEqual(errors,[]);console.log('PASS two isolated real WebGL scenes, actual H input, public pose relay, shared swing, tumble, stars, recovery and consent opt-out')
}finally{await browser.close()}
