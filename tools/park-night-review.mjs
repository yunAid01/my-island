import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
// Fixed game cameras, real park controller and menu route. No account or remote requests.
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
 import {themePark} from './src/render/theme-park/theme-park.ts'
 import {selectGuestStorage} from './src/render/online/island-storage.ts'
 import {passInPage} from './tools/travel-pass.mjs'
 import {settlement} from './src/world/land/settlement.ts'
 import {parkClear,parkGoal,readPark} from './src/world/park/theme-park.ts'
 import {buntingPosts} from './src/world/park/park-footprints.ts'
 selectGuestStorage(0)
 let clock=Date.UTC(2026,11,25,13),scene,camera
 const none=()=>{},stock=settlement(null),park=themePark({online:false,seat:()=>0,now:()=>clock,wearing:()=>0,avatar:none,inventory:()=>stock,reset:none,begin:none,leave:none,save:none,locked:()=>false,openBait:none,openBoard:none})
 const reader={render(s,c){scene=s;camera=c}},root=document.querySelector('#funfair')
 function step(n=1){for(let i=0;i<n;i++){clock+=50;park.frame(reader,.05,[])}}
 park.enter();root.querySelector('.act').click();step(25);passInPage(step)
 const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});gl.setPixelRatio(1);gl.setSize(innerWidth,innerHeight)
 const pools=scene.getObjectByName('park-lamp-pools'),after=pools.geometry,old=[]
 function disk(x,z,r){const g=new T.PlaneGeometry(r,r);g.rotateX(-Math.PI/2);g.translate(x,.08,z);old.push(g)}
 for(const p of buntingPosts)disk(p.x,p.z,6.5)
 for(const s of [-1,1])for(const x of [2.865,12.931])disk(x*s,15.675,5.5)
 const before=mergeGeometries(old,false);old.forEach(g=>g.dispose())
 const meadow=scene.getObjectByName('park-meadow-marks'),newColor=new T.Color()
 function snap(geo){pools.geometry=geo;newColor.copy(meadow.material.color);if(geo===before)meadow.material.color.setHex(0xffffff);gl.render(scene,camera);meadow.material.color.copy(newColor);return {calls:gl.info.render.calls,triangles:gl.info.render.triangles,shot:gl.domElement.toDataURL('image/png').split(',')[1]}}
 function samples(){return {before:snap(before),after:snap(after)}}
 window.review=()=>{
  if(!pools.visible)throw Error('night pool invisible')
  const arrival=samples();root.querySelector('[data-park-go="11"]').click()
  let midpoint,frames=0,maxStep=0
  while(!document.querySelector('#parkCard[open]')&&frames++<800){
   const a=park.point().position.clone();step();const p=park.point().position
   maxStep=Math.max(maxStep,p.distanceTo(a))
   if(!parkClear(p.x,p.z,readPark(null).sites))throw Error('blocked route '+p.toArray())
   if(!midpoint&&p.z<-13.4)midpoint=samples()
  }
  if(!midpoint||frames>=800)throw Error('could not reach the night attraction via real route: '+park.point().position.toArray())
  const goal=parkGoal(11),p=park.point().position;if(Math.hypot(p.x-goal.x,p.z-goal.z)>2)throw Error('wrong destination')
  clock=Date.UTC(2026,11,25,4);step(25)
  if(pools.visible)throw Error('day pool visible')
  const day=samples();if(day.before.shot!==day.after.shot)throw Error('day rendering changed')
  pools.geometry=after;return {arrival,midpoint,frames,maxStep,dayUnchanged:true}
 }
`,loader:'ts',resolveDir:process.cwd()},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
await mkdir('.local-only',{recursive:true})
try{
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
  await page.setContent('<body></body>');await page.addScriptTag({content:outputFiles[0].text})
  const result=await page.evaluate(()=>window.review())
  for(const point of ['arrival','midpoint'])for(const side of ['before','after']){
   const v=result[point][side];await writeFile('.local-only/park-night-'+point+'-'+side+'-'+width+'.png',Buffer.from(v.shot,'base64'));delete v.shot
  }
  assert.ok(result.maxStep<=.701);assert.deepEqual(errors,[])
  for(const point of ['arrival','midpoint']){assert.equal(result[point].after.calls,result[point].before.calls);assert.ok(result[point].after.triangles-result[point].before.triangles<=10)}
  console.log(width,JSON.stringify(result));await page.close()
 }
}finally{await browser.close()}