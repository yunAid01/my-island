import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'

const {outputFiles}=await build({stdin:{contents:`
 import {WebGLRenderer} from 'three'
 import {cityTour} from './src/render/city/city-tour.ts'
 import {themePark} from './src/render/theme-park/theme-park.ts'
 import {parkPetVisitors} from './src/world/park/park-pet-play.ts'
 import {settlement} from './src/world/land/settlement.ts'
 import {selectGuestStorage} from './src/render/online/island-storage.ts'
 import {passInPage} from './tools/travel-pass.mjs'
 selectGuestStorage(0)
 const none=()=>{},purse=settlement(null),pets=()=>parkPetVisitors({role:0,daycare:['curl']})
 const city=cityTour({role:()=>0,avatar:none,wearing:()=>0,hat:none,online:true,petVisitors:pets,reset:none,leave:none,openChat:none})
 const park=themePark({online:true,seat:()=>0,now:()=>1e8,wearing:()=>0,avatar:none,petVisitors:pets,inventory:()=>purse,
  reset:none,begin:none,leave:none,save:none,locked:()=>false,openBait:none,openBoard:none})
 let scene,camera,time=0,where='city'
 const renderer={render(s,c){scene=s;camera=c}}
 const peer=(city)=>({role:1,zone:'travel',seed:0,x:3,y:.12,z:city?-34:13,yaw:0,wave:false,action:'',age:0,daycare:['wawa'],...(city?{city:true}:{park:true})})
 const advance=(n,remote=true)=>{for(let i=0;i<n;i++){time+=.1;where==='city'?city.frame(renderer,.1,time,remote?[peer(true)]:[]):park.frame(renderer,.1,remote?[peer(false)]:[])}}
 window.cityBoard=()=>{where='city';city.enter();advance(2,false)}
 window.cityArrive=()=>{document.querySelector('[data-city-skip]').click();advance(3)}
 window.parkBoard=()=>{document.querySelector('#futureCity')?.setAttribute('hidden','');where='park';park.enter();advance(2,false)}
 window.parkArrive=()=>{document.querySelector('#funfair .act').click();advance(3)}
 window.parkPass=()=>passInPage(()=>advance(1,false))
 window.advance=advance
 window.parkPoint=()=>park.point().position.toArray()
 window.pet=(role,id)=>{const o=scene.getObjectByName('travel-pet-'+role+'-'+id);return o?{visible:o.visible,parent:o.parent.name,position:o.position.toArray()}:null}
 window.photo=([width,height])=>{const gl=new WebGLRenderer({antialias:true,preserveDrawingBuffer:true});gl.setSize(width,height);gl.render(scene,camera)
  const result=gl.domElement.toDataURL('image/png').split(',')[1];gl.dispose();return result}
 `,loader:'ts',resolveDir:process.cwd()},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
await mkdir('.local-only',{recursive:true})
try{
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
  await page.setContent('<body></body>');await page.addScriptTag({content:outputFiles[0].text})
  const pet=(role,id)=>page.evaluate(([r,i])=>window.pet(r,i),[role,id])
  await page.evaluate(()=>window.cityBoard())
  assert.equal((await pet(0,'boksul')).parent,'city-train-seat')
  assert.equal(await pet(0,'curl'),null)
  await page.evaluate(()=>window.cityArrive())
  assert.equal((await pet(0,'boksul')).visible,true)
  assert.equal((await pet(1,'park')).visible,true)
  assert.equal(await pet(1,'wawa'),null)
  const before=(await pet(0,'boksul')).position
  await page.keyboard.down('ArrowUp');await page.evaluate(()=>window.advance(10));await page.keyboard.up('ArrowUp')
  assert.notDeepEqual((await pet(0,'boksul')).position,before)
  const city=await page.evaluate(size=>window.photo(size),[width,height])
  await writeFile('.local-only/travel-pets-city-'+width+'.png',Buffer.from(city,'base64'))
  await page.evaluate(()=>window.parkBoard())
  assert.equal((await pet(0,'boksul')).parent,'park-ship-deck')
  await page.evaluate(()=>window.parkArrive())
  assert.equal((await pet(0,'boksul')).visible,true)
  assert.equal((await pet(1,'park')).visible,true)
  await page.evaluate(()=>window.advance(2,false));assert.equal((await pet(1,'park')).visible,false)
  const park=await page.evaluate(size=>window.photo(size),[width,height])
  await writeFile('.local-only/travel-pets-park-'+width+'.png',Buffer.from(park,'base64'))
  await page.evaluate(()=>window.parkPass())
  await page.locator('#funfair [data-park-go="7"]').click()
  const paused=await page.evaluate(()=>{const d=document.body.appendChild(document.createElement('dialog'));d.id='travel-pause-test';d.showModal();return window.parkPoint()})
  await page.evaluate(()=>window.advance(12,false))
  assert.deepEqual(await page.evaluate(()=>window.parkPoint()),paused)
  await page.evaluate(()=>{document.querySelector('#travel-pause-test').close();window.advance(12,false)})
  assert.notDeepEqual(await page.evaluate(()=>window.parkPoint()),paused)
  assert.deepEqual(errors,[])
  await page.close()
  console.log('PASS '+width+' city train, ferry, local/remote companion visibility, daycare exclusion, movement and departure')
 }
}finally{await browser.close()}
