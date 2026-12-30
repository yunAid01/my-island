import {build} from 'esbuild'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'

const {outputFiles}=await build({stdin:{contents:`
 import {WebGLRenderer} from 'three'
 import {themePark} from './src/render/theme-park/theme-park.ts'
 import {selectGuestStorage} from './src/render/online/island-storage.ts'
 import {passInPage} from './tools/travel-pass.mjs'
 import {settlement} from './src/world/land/settlement.ts'
 import {parkTrees} from './src/world/park/park-timber.ts'
 import {parkClear} from './src/world/park/theme-park.ts'
 selectGuestStorage(0)
 let clock=1e8,scene,camera
 const none=()=>{},inventory=settlement(null);inventory.axe=true
 const park=themePark({online:false,seat:()=>0,now:()=>clock,wearing:()=>0,avatar:none,inventory:()=>inventory,
  reset:none,begin:none,leave:none,save:none,locked:()=>false,openBait:none,openBoard:none})
 const renderer={render(s,c){scene=s;camera=c}},root=document.querySelector('#funfair')
 park.enter();root.querySelector('.act').click()
 function step(n=1){for(let i=0;i<n;i++){clock+=100;park.frame(renderer,.1,[])}}
 step();passInPage(step)
 window.step=step
 window.parkChop=()=>{
  const tree=parkTrees[12],yaw=tree.yaw+Math.PI/2,x=tree.x+2.04*Math.sin(yaw),z=tree.z+2.04*Math.cos(yaw)
  if(!parkClear(x,z))throw Error('invalid side fixture')
  const p=park.point().position;p.set(x,.04,z);step();root.querySelector('.act').click()
  step(10);return {x,z,actual:p.toArray(),state:root.dataset.mode,wood:inventory.wood,yaw:park.point().rotation.y}
 }
 window.near=(i)=>{
  const id=['chicken','toast','spoon','peace'][i],host=scene.getObjectByName('stroll-'+id)
  if(!host)throw Error('missing '+id)
  park.point().position.copy(host.position).addScalar(0)
  park.point().position.x+=1.4
  step()
  return {x:host.position.x,z:host.position.z}
 }
 window.host=i=>scene.getObjectByName('stroll-'+['chicken','toast','spoon','peace'][i]).position.toArray()
 window.photo=([width,height])=>{
  const gl=new WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  const lens=camera.clone();lens.aspect=width/height;lens.updateProjectionMatrix()
  gl.setSize(width,height);gl.render(scene,lens)
  const file=gl.domElement.toDataURL('image/png').split(',')[1]
  gl.dispose();return file
 }
 `,loader:'ts',resolveDir:process.cwd()},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
await mkdir('.local-only',{recursive:true})
try{
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  try{
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
   await page.setContent('<body></body>');await page.addScriptTag({content:outputFiles[0].text})
   await page.evaluate(()=>window.step(8))
   for(let i=0;i<4;i++){
    await page.evaluate(i=>window.near(i),i)
    await page.locator('#funfair .act').click()
    const card=page.locator('#parkCard[open]')
    await card.waitFor()
    assert.equal(await card.locator('[data-botta-choice]').count(),3)
    let last=''
    for(let n=0;n<4;n++){
     await card.locator('[data-botta-choice="1"]').click()
     const text=await card.innerText()
     assert.notEqual(text,last);last=text
     await page.evaluate(()=>window.step(3))
    }
    const where=await page.evaluate(i=>window.host(i),i)
    await page.evaluate(()=>window.step(10))
    assert.deepEqual(await page.evaluate(i=>window.host(i),i),where)
    if(i===3){
     assert.ok(await card.locator('[data-rules-guide]').isVisible())
     await page.screenshot({path:'.local-only/park-dialogue-'+width+'.png'})
     const bytes=await page.evaluate(size=>window.photo(size),[width,height])
     await writeFile('.local-only/park-host-'+width+'.png',Buffer.from(bytes,'base64'))
    }
    await card.locator('[data-park-close]').click()
    await page.evaluate(()=>window.step(5))
   }
   const cut=await page.evaluate(()=>window.parkChop())
   assert.equal(cut.state,'chop')
   assert.ok(Math.hypot(cut.actual[0]-cut.x,cut.actual[2]-cut.z)<.13)
   assert.equal(cut.wood,3)
   const bytes=await page.evaluate(size=>window.photo(size),[width,height])
   await writeFile('.local-only/park-chop-'+width+'.png',Buffer.from(bytes,'base64'))
   assert.deepEqual(errors,[])
  }finally{await page.close()}
 }
 console.log('PASS all four park hosts: repeated choice varies, focus freezes, rules guide and desktop/mobile renders')
}finally{await browser.close()}
