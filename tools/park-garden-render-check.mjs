import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
const {outputFiles}=await build({stdin:{contents:`
 import {WebGLRenderer} from 'three'
 import {themePark} from './src/render/theme-park/theme-park.ts'
 import {selectGuestStorage} from './src/render/online/island-storage.ts'
 import {passInPage} from './tools/travel-pass.mjs'
 import {settlement} from './src/world/land/settlement.ts'
 import {parkClear,readPark} from './src/world/park/theme-park.ts'
 selectGuestStorage(0)
 let clock=1e8,scene,camera
 const none=()=>{},inventory=settlement(null)
 const park=themePark({online:false,seat:()=>0,now:()=>clock,wearing:()=>0,avatar:none,inventory:()=>inventory,
  reset:none,begin:none,leave:none,save:none,locked:()=>false,openBait:none,openBoard:none})
 const renderer={render(s,c){scene=s;camera=c}},root=document.querySelector('#funfair')
 park.enter();root.querySelector('.act').click()
 function step(){clock+=50;park.frame(renderer,.05,[])}
 step();passInPage(step)
 const gl=new WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 gl.setSize(innerWidth,innerHeight)
 const district=scene.children.filter(o=>['park-garden-land','park-garden-lawn','park-garden-trail','park-garden-pavilion','park-garden-terraces','park-garden-roof-native'].includes(o.name))
 function snap(enabled){
  district.forEach(o=>o.visible=enabled);gl.render(scene,camera)
  return {calls:gl.info.render.calls,triangles:gl.info.render.triangles}
 }
 window.garden=()=>{
  const before=snap(false),after=snap(true)
  root.querySelector('[data-park-go="18"]').click()
  let frames=0,maxStep=0
  while(!document.querySelector('#parkCard[open]')&&frames++<800){
   const a=park.point().position.clone();step();const p=park.point().position
   maxStep=Math.max(maxStep,p.distanceTo(a))
   if(!parkClear(p.x,p.z,readPark(null).sites))throw Error('blocked step '+p.toArray())
  }
  if(frames>=800)throw Error('garden unreachable')
  document.querySelector('[data-garden-watch]').click();step()
  const nearBefore=snap(false),nearAfter=snap(true)
  const capture=gl.domElement.toDataURL('image/png').split(',')[1]
  return {frames,maxStep,before,after,nearBefore,nearAfter,capture}
 }
`,loader:'ts',resolveDir:process.cwd()},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
await mkdir('.local-only',{recursive:true})
try{
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.setContent('<body></body>');await page.addScriptTag({content:outputFiles[0].text})
  const {capture,...metrics}=await page.evaluate(()=>window.garden())
  await writeFile('.local-only/garden-refined-'+width+'.png',Buffer.from(capture,'base64'))
  assert.ok(metrics.maxStep<=.701);assert.deepEqual(errors,[])
  console.log(width,JSON.stringify(metrics))
  await page.close()
 }
}finally{await browser.close()}