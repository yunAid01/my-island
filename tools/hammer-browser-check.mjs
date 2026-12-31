import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {friend} from './src/render/people/friends.ts'
 import {playMenu} from './src/render/hud/play-menu.ts'
 import {hammerControls,hammerSetting} from './src/render/pets/toy-hammer.ts'
 import {publicPose,readPose} from './src/world/talk/pair.ts'
 import {hammerPart} from './src/render/hammer-play/part.ts'
 window.hammerPart=hammerPart
 import {selectGuestStorage} from './src/render/online/island-storage.ts'
 window.setup=role=>{
  selectGuestStorage(role)
  const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),camera=new T.PerspectiveCamera(40,innerWidth/innerHeight,.1,60)
  renderer.setSize(innerWidth,innerHeight);document.body.prepend(renderer.domElement)
  scene.background=new T.Color(0xe3f0cc)
  const sky=new T.HemisphereLight(0xfff3d5,0x9cadc5,2),sun=new T.DirectionalLight(0xffebd1,2);sun.position.set(-3,6,4);scene.add(sky,sun)
  const ground=new T.Mesh(new T.PlaneGeometry(30,30),new T.MeshStandardMaterial({color:0xbcca88}));ground.rotation.x=-Math.PI/2;scene.add(ground)
  const actors=[friend(scene,false),friend(scene,true)]
  actors[0].root.position.set(-.72,0,0);actors[1].root.position.set(.72,0,0)
  camera.position.set(0,5.2,innerWidth<600?15:12.5);camera.lookAt(0,2.3,0)
  let clock=10,peer=null;const none=()=>{}
  const fun=playMenu(actors,()=>role,()=>clock,()=>true,none,none,true,()=>true)
  const toy=hammerControls({players:actors,active:()=>role,now:()=>clock,button:document.querySelector('#hammer'),fun,zone:()=> 'home',seed:()=>0,riding:none,blocked:()=>false,notice:none,get:i=>i===1-role?peer:null,kind:()=>window.kind??0})
  document.body.append(hammerSetting(role));window.addEventListener('keydown',e=>toy.key(e))
  window.advance=({time,packet})=>{
   clock=time;peer=packet?readPose(packet,role):null
   if(peer)actors[1-role].root.rotation.y=peer.yaw
   for(const [i,a] of actors.entries())a.animate(clock+i*.3,0,false,0)
   fun.tick(clock);const hits=toy.tick();window.toyHammer=toy;fun.draw(clock,peer,true,clock,hits,toy.directions(),toy.pressures())
   const own=actors[role].root
   const pose=publicPose({role,zone:'home',seed:0,x:own.position.x,y:0,z:0,yaw:own.rotation.y,wave:false,...fun.packet(clock),...toy.packet()})
   const visible=(obj)=>{for(let a=obj;a;a=a.parent)if(!a.visible)return false;return true}
   const visual=actors.map(a=>({height:a.root.getObjectByName('portrait-body').scale.y,turn:a.root.getObjectByName('portrait-body').rotation.y,size:a.root.getObjectByName('toy-hammer-head')?.scale.x??0,mallet:visible(a.root.getObjectByName('toy-hammer-mallet')),stars:visible(a.root.getObjectByName('toy-hammer-dizzy-stars')),tilt:a.root.getObjectByName('portrait-body').rotation.z,headX:a.root.getObjectByName('portrait-head').getWorldPosition(new T.Vector3()).x}))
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
  await p.setContent('<html><meta charset="utf-8"><style>body{margin:0;font:16px sans-serif}button{position:relative;margin:4px}canvas{position:absolute;inset:0}</style><body><button id="wave">인사</button><button id="hammer">뿅망치</button></body></html>');await p.addScriptTag({content:outputFiles[0].text});await p.evaluate(i=>window.setup(i),i);await p.evaluate(()=>window.hammerPart)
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
 // Hold: both screens see the same whirl, and the hammer swells stage by stage.
 const shots=async name=>{for(const [i,p] of pages.entries())await p.screenshot({path:'.local-only/'+name+(i?'-mobile':'-PC')+'.png'})}
 await pages[0].keyboard.down('KeyH')
 const sizes=[]
 for(const [stage,time] of [12.2,13.7,15.2,17.6].entries()){
  await next(time-.02);await next(time-.01);await next(time);await next(time+.001)
  assert.ok(states[0].pose.age>1,'the whirl travels as an old-page-safe action')
  assert.ok(states.every(s=>s.visual[0].mallet&&s.visual[1].height===1))
  assert.ok(Math.abs(states[0].visual[0].size-states[1].visual[0].size)<.08,'same hammer size on both screens')
  sizes.push(states[1].visual[0].size);await shots('stage-'+stage)
 }
 for(let i=1;i<4;i++)assert.ok(sizes[i]>sizes[i-1]+.6,'the hammer grows at every stage: '+sizes)
 assert.match(await pages[0].locator('#hammer').innerText(),/최대/)
 await pages[0].keyboard.up('KeyH')
 for(const [name,age] of [['slam-0',.08],['slam-1',.17],['slam-2',.27],['slam-3',.37],['slam-4',.48],['slam-5',.75]]){
  await next(17.6+age);await next(17.601+age);await shots(name)
  if(age>.4&&age<.8)for(const s of states)assert.ok(s.visual[1].height<.25&&s.visual[0].height===1)
 }
 await next(18.69);await next(18.7);assert.ok(states.every(s=>!s.visual[0].mallet&&s.visual[1].height<.25),'still flat after the hammer lifts')
 await shots('flat')
 await next(19);await shots('pop');await next(19.08);await shots('pop-2')
 await next(19.6);await next(19.7)
 assert.ok(states.every(s=>s.visual.every(v=>v.height===1)))
 await pages[1].locator('#hammerSetting').click();await next(20);await next(20.1);await pages[0].keyboard.press('KeyH');await next(20.25)
 assert.ok(states.every(s=>s.visual.every(v=>!v.mallet&&!v.stars)),'opt-out prevents swing and hit')
 await pages[1].locator('#hammerSetting').click();await next(21);await next(21.1)
 const touch=await pages[1].context().newCDPSession(pages[1])
 const b=await pages[1].locator('#hammer').boundingBox()
 const start=()=>touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+8,y:b.y+8}]})
 await start();await next(22)
 await touch.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});await next(22.1)
 assert.equal(states[1].pose.action,'')
 await start();await next(28.3)
 await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await next(28.31);await next(28.32)
 assert.equal(states[1].pose.hammerPower,100)
 await next(28.925);await next(28.93)
 assert.ok(states.every(s=>s.visual[0].height<.25))
 assert.deepEqual(errors,[]);console.log('PASS two isolated real WebGL scenes, actual H input, public pose relay, shared swing, tumble, stars, recovery and consent opt-out')
}finally{await browser.close()}
