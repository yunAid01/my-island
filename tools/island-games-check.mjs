import {build} from 'esbuild'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'

// Four independent clients, the production packet codec and a deterministic clock.
// Leave transport/login to the full browser suite. No profile or external services.
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {islandGames} from './src/app/motion/island-games.ts'
 import {friend} from './src/render/people/friends.ts'
 import {guestStyle} from './src/render/people/guest-style.ts'
 import {petModel} from './src/render/pets/pet-model.ts'
 import {publicPose,readPose} from './src/world/talk/pair.ts'
 import {selectGuestStorage} from './src/render/online/island-storage.ts'
 window.setup=role=>{
  selectGuestStorage(role)
  const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  const camera=new T.OrthographicCamera(-3.9,3.9,3.2,-1.4,.1,50)
  renderer.setSize(innerWidth,Math.round(innerWidth*4.6/7.8))
  document.body.prepend(renderer.domElement)
  scene.background=new T.Color(0xdcebbb)
  camera.position.set(0,3,8);camera.lookAt(0,0,0)
  const sun=new T.DirectionalLight(0xffecd6,2.1);sun.position.set(2,6,4)
  scene.add(sun,new T.HemisphereLight(0xfff4e1,0xb8b0a0,2))
  const actors=[0,1,2,3].map(i=>friend(scene,!!(i%2)))
  for(const i of [2,3])guestStyle(actors[i].root,i)
  const pet=petModel(scene,'boksul')
  pet.root.position.set(1.65,0,.4)
  let peers=[]
  const games=islandGames({actors,active:()=>role,notice:s=>document.querySelector('output').textContent=s,
   get:r=>peers[r],riding:()=>false,tool:()=>'',busy:()=>false,school:{staying:()=>false,packet:()=>({})},fun:{canSwing:()=>true,packet:()=>({action:''})},
   companions:{model:(i,id)=>id==='boksul'?pet:{}},extraFollowers:{pet:i=>i===0?pet.root:undefined}})
  window.frame=({packets,now,positions,draw})=>{
   peers=packets.map(p=>readPose(p,role))
   actors.forEach((a,i)=>{a.root.position.set(positions[i],0,0);a.animate(now/1000,0,false)})
   pet.move(now/1000,0,.016)
   games.tick(now,true)
   let visible,held
   games.draw(()=>{
    visible=actors.map(a=>a.root.visible)
    held=pet.root.position.y>.3
    if(draw)renderer.render(scene,camera)
   })
   return {visible,held,packet:publicPose({role,zone:'home',seed:0,x:positions[role],y:0,z:0,yaw:0,
    wave:false,action:'',age:0,game:games.packet()})}
  }
 }
`,resolveDir:process.cwd(),loader:'ts'},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
const errors=[],pages=[]
await mkdir('.local-only',{recursive:true})
try{
 for(let role=0;role<4;role++){
  const touch=role%2===1
  const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1000,height:670},hasTouch:touch})
  pages.push(page)
  page.on('pageerror',e=>errors.push(e.message))
  await page.setContent('<meta charset=utf-8><style>output{display:block}body{margin:0;background:#fff6de;color:#254c43}button,output{margin:4px;font:bold 15px system-ui;border:0;padding:8px;border-radius:12px}button{background:#236452;color:white}</style><dialog id=playMenu><section class=friends></section></dialog><button id=toyHammer hidden></button><output></output>')
  await page.addScriptTag({content:outputFiles[0].text})
  await page.evaluate(i=>window.setup(i),role)
 }
 let states=[],positions=[-2.7,-.9,.9,2.7],shift=0
 async function step(now,draw=false){
  const packets=states.map(s=>s.packet)
  states=await Promise.all(pages.map(p=>p.evaluate(a=>window.frame(a),{packets,now:now+shift,positions,draw})))
 }
 const shot=(role,title)=>pages[role].screenshot({path:'.local-only/'+title+'.png'})
 await step(10000);await step(10200)
 await pages[3].tap('#petDash')
 await step(10500);positions[3]=2.65;await step(10700,true)
 assert.ok(states.every(s=>s.held))
 await shot(0,'dash-PC');await shot(3,'dash-mobile')
 await step(24000);assert.ok(states.every(s=>s.held),'carry persists beyond 12 seconds')
 shift=14000
 assert.equal(await pages[0].locator('#petDash').isVisible(),false,'owner too far')
 positions[0]=1;await step(10900);await pages[0].click('#petDash')
 await step(11000);await step(11200)
 positions[0]=-2.7
 assert.ok(states.every(s=>!s.held))
 await step(17000);await step(17200)
 await pages[0].evaluate(()=>document.getElementById('playMenu').showModal())
 await pages[0].click('#hideInvite')
 await step(17500);await step(17700)
 await pages[1].tap('#hideSeek');await pages[3].tap('#hideSeek')
 await step(18000);await step(18200)
 await pages[0].click('#hideSeek')
 await step(18500);await step(18700,true)
 assert.deepEqual(states[0].visible,[true,false,true,false])
 assert.ok(states[1].visible[1]&&states[3].visible[3])
 await shot(0,'seek-count');await shot(1,'hide-mobile')
 positions[3]=8
 await step(31000);await step(31200,true)
 assert.deepEqual(states[0].visible,[true,true,true,false])
 await shot(0,'seek-PC')
 await pages[0].click('#hideSeek');await step(31500);await step(31700)
 assert.equal(states[0].packet.game.found,2)
 positions[0]=7
 await step(32000);await pages[0].click('#hideSeek')
 await step(32200);await step(32400)
 assert.equal(states[0].packet.game.found,10)
 await step(35000);await step(35200)
 assert.ok(states.every(s=>!s.packet.game&&s.visible.every(Boolean)))
 assert.deepEqual(errors,[])
 console.log('PASS four clients: carry, recall, join, hide, view, tag twice, reset')
}finally{await browser.close()}
