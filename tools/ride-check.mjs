import {build} from 'esbuild'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {lap} from '../src/world/monsters/star-run.ts'
import {boardingPrep} from '../src/world/park/ride-boarding.ts'

const prep=boardingPrep*1000

// Four independent themePark instances use the main scene and input paths.
// Only rasterise requested snapshots. All other frames inspect the live scene.
export async function checkRides(browser,capture=false,output='.'){
 const {outputFiles}=await build({stdin:{contents:`
  import {WebGLRenderer} from 'three'
  import {themePark} from './src/render/theme-park/theme-park.ts'
  import {selectGuestStorage} from './src/render/online/island-storage.ts'
  import {passInPage} from './tools/travel-pass.mjs'
  import {publicPose,readPose} from './src/world/talk/pair.ts'
  window.visit=role=>{
   selectGuestStorage(role)
   let clock=1e8,scene,camera,frameFog
   const none=()=>{},purse={axe:true,miles:500}
   const park=themePark({online:true,seat:()=>role%2,now:()=>clock,wearing:()=>0,avatar:none,inventory:()=>purse,
    reset:none,begin:none,leave:none,save:none,locked:()=>false,openBait:none,openBoard:none})
   const renderer={render(s,c){scene=s;camera=c;frameFog=s.fog}}
   const root=document.querySelector('#funfair')
   park.enter()
   root.querySelector('.act').click()
   passInPage(()=>park.frame(renderer,.1,[]))
   window.advance=({peers=[],now,dt=.1})=>{
    clock=now
    park.frame(renderer,dt,peers.map(p=>readPose(p,role)).filter(Boolean))
    const rider=park.point(),{x,y,z}=rider.position,fair=park.packet()
    const pose=publicPose({role,zone:'travel',seed:0,x,y,z,yaw:rider.rotation.y,action:'',wave:false,age:0,park:park.walking(),fair})
    if(fair&&!pose.fair)throw Error('invalid ride packet for seat '+role)
    if(![...camera.position,...camera.quaternion,camera.fov].every(Number.isFinite))throw Error('invalid camera')
    return JSON.parse(JSON.stringify(pose))
   }
   window.go=site=>{
    root.querySelector('[data-park-go="'+site+'"]').click()
    for(let i=0;i<120&&!document.querySelector('#parkCard[open]');i++){
     park.frame(renderer,.2,[])
    }
    if(!document.querySelector('#parkCard[open]'))throw Error('unreachable park site '+site)
   }
   window.inspect=()=>{
    const rider=park.point()
    const train=scene.getObjectByName('star-run-train')
    const seats=train.children.map(car=>car.getObjectByName('portrait-body')?.parent)
    return {mode:root.dataset.mode,fov:camera.fov,visible:rider.visible,slot:seats.indexOf(rider),
     car:train.children[0].position.toArray(),onBoard:seats.filter(Boolean).length,
     actors:seats.filter(s=>s?.visible).length,info:root.querySelector('output').textContent}
   }
   // Clone the lens so both aspect ratios capture the very same front seat.
   let webgl
   window.photo=([width,height])=>{
    webgl??=new WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
    const lens=camera.clone()
    lens.aspect=width/height
    lens.updateProjectionMatrix()
    webgl.setSize(width,height)
    const fog=scene.fog
    scene.fog=frameFog
    try{webgl.render(scene,lens)}finally{scene.fog=fog}
    return webgl.domElement.toDataURL('image/jpeg',.94).split(',')[1]
   }
  }
 `,loader:'ts',resolveDir:process.cwd()},bundle:true,format:'iife',write:false})
 const pages=[],errors=[]
 let peers=[],now=1e8
 async function frame(ms=100){
  now+=ms
  peers=await Promise.all(pages.map(p=>p.evaluate(data=>window.advance(data),{now,peers,dt:ms/1000})))
 }
 const inspect=()=>Promise.all(pages.map(p=>p.evaluate(()=>window.inspect())))
 async function photo(role,label,width,height){
  const data=await pages[role].evaluate(size=>window.photo(size),[width,height])
  await writeFile(join(output,'screen-coaster-'+label+'.jpg'),Buffer.from(data,'base64'))
 }
 async function launch(site){
  const [host,...others]=pages
  await host.evaluate(n=>window.go(n),site)
  await host.click('[data-seats="4"]')
  await host.click(site===8?'[data-coaster]':'[data-race]')
  await frame()
  await frame()
  await Promise.all(others.map(p=>p.click('[data-join-ride="0"]')))
  for(let i=0;i<3;i++)await frame()
  for(const p of peers){
   assert.equal(p.fair.start,peers[0].fair.start)
   assert.deepEqual(p.fair.members,[0,1,2,3])
  }
  assert.ok(peers[0].fair.start>now)
  await frame(peers[0].fair.start-now)
  await frame()
 }
 try{
  await Promise.all([0,1,2,3].map(async role=>{
   const p=pages[role]=await browser.newPage({viewport:role%2?{width:390,height:844}:{width:1280,height:720}})
   p.setDefaultTimeout(18000)
   p.on('pageerror',err=>errors.push(err.message))
   await p.setContent('<!doctype html><html lang="ko"><body></body></html>')
   await p.addScriptTag({content:outputFiles[0].text})
   await p.evaluate(i=>window.visit(i),role)
  }))
  await frame()
  await launch(8)
  const initial=await inspect()
  for(const [i,v] of initial.entries()){
   assert.equal(v.mode,'coaster')
   assert.equal(v.slot,i)
   // While boarding, every rider sees themselves climb in from the platform.
   assert.equal(v.visible,true)
   assert.equal(v.actors,4)
   assert.equal(v.onBoard,4)
   assert.match(v.info,/초 뒤 출발/)
  }
  await Promise.all(pages.map((p,i)=>p.click('[data-lens="'+i+'"]')))
  await frame(prep+3500)
  const moving=await inspect()
  assert.notDeepEqual(moving[0].car,initial[0].car)
  for(const [i,v] of moving.entries()){
   assert.deepEqual(v.car,moving[0].car)
   assert.match(v.info,/4인/)
   assert.equal(v.visible,i!==0)
   if(i)assert.equal(v.fov,[0,60,53,52][i])
  }
  if(capture){
   const start=peers[0].fair.start
   await frame(start+prep+12500-now)
   await photo(3,'sky',390,844)
   await frame(start+prep+14000-now)
   await photo(0,'front',1280,720)
   await photo(0,'front-mobile',390,844)
  }
  await frame(Math.ceil(lap*1000))
  for(const v of await inspect())assert.equal(v.mode,'walk')
  await launch(4)
  const [driver,guest,third,fourth]=pages
  await guest.click('[data-lens="1"]')
  await third.click('[data-lens="2"]')
  await frame()
  const race=await inspect()
  for(const [i,v] of race.entries()){
   assert.equal(v.mode,'race')
   assert.equal(v.fov,[44,78,63,44][i])
   assert.equal(v.visible,i!==1)
  }
  const start=peers[0].fair.bumper
  await guest.keyboard.down('ArrowUp')
  await guest.click('#funfair .act')
  await fourth.keyboard.down('ArrowLeft')
  await frame()
  assert.equal(peers[1].fair.bumper.boost,1)
  assert.equal(peers[1].fair.bumper.follow,true)
  assert.equal(peers[3].fair.bumper.x,-1)
  for(let i=0;i<5;i++)await frame()
  const after=peers[0].fair.bumper
  assert.ok(after.ms<start.ms&&after.cars[1][8]>0)
  for(const i of [1,3])assert.notDeepEqual(after.cars[i].slice(0,2),start.cars[i].slice(0,2))
  await driver.click('#funfair .return')
  await driver.getByRole('button',{name:'그만두기'}).click()
  await frame();await frame()
  for(const v of await inspect())assert.equal(v.mode,'walk')
  assert.ok(peers.every(p=>p.fair===undefined))
  assert.deepEqual(errors,[])
  console.log('four park sessions completed a coaster lap and exchanged live bumper inputs')
 }finally{await Promise.all(pages.map(p=>p.close()))}
}
