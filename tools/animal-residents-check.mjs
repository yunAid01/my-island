import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
// Isolated local renderer and real neighbor menu; no online requests or real saves.
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {neighbors} from './src/render/residents/neighbors.ts'
 import {animalResidents} from './src/world/residents/roster/animal-residents.ts'
 import {animalResidentModel} from './src/render/residents/visual/animal-resident-model.ts'
 window.setup=(world)=>{
  const scene=new T.Scene()
  scene.background=new T.Color(0xf5efd8)
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  renderer.setSize(innerWidth,innerHeight)
  renderer.setPixelRatio(1)
  renderer.shadowMap.enabled=true
  document.body.append(renderer.domElement)
  const sun=new T.DirectionalLight(0xffedd6,3)
  sun.position.set(4,7,6);sun.castShadow=true;scene.add(sun,new T.HemisphereLight(0xfff9e5,0x8cb0ae,2.0))
  const roster=animalResidents(world)
  const controller=neighbors(new T.Scene(),null,(_x,_z,arrive)=>arrive(),()=>undefined,()=>{},undefined,undefined,undefined,world)
  controller.tick(1,new T.Vector3(0,0,0),true)
  const panorama=new T.Scene();panorama.background=scene.background;panorama.add(sun,new T.HemisphereLight(0xfff9e5,0x8cb0ae,2))
  const base=new T.Mesh(new T.PlaneGeometry(25,25),new T.MeshStandardMaterial({color:0xb9cc98,roughness:.95}));base.rotation.x=-Math.PI/2;base.receiveShadow=true;panorama.add(base)
  roster.forEach((resident,i)=>{
   const model=animalResidentModel(panorama,resident)
   model.root.position.set((i-(innerWidth<500?1:2))*2.0,0,innerWidth<500?(i<3?0:2.4):0)
   if(innerWidth<500&&i>=3)model.root.position.x=(i-3.5)*2.0
   model.root.rotation.y=-.16;model.animate(i*.4,0,false)
  })
  const aspect=innerWidth/innerHeight,half=innerWidth<500?6.1:3.35
  const camera=new T.OrthographicCamera(-half*aspect,half*aspect,half,-half,.1,100)
  camera.position.set(0,4.6,12);camera.lookAt(0,.8,innerWidth<500?1.2:0)
  renderer.render(panorama,camera)
  window.controller=controller
 }
`,loader:'ts',resolveDir:process.cwd()},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
await mkdir('.local-only',{recursive:true})
try{
 for(const world of ['gang-park-park-min','hyoseon-hyerin'])for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}})
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.setContent('<!doctype html><html lang="ko"><meta charset="utf-8"><style>html,body{margin:0;background:#f5efd8} dialog{max-width:85%;border:3px solid #d2bda0;border-radius:22px;background:#fff8de;padding:22px}</style></html>')
  await page.addScriptTag({content:outputFiles[0].text})
  await page.evaluate(world=>window.setup(world),world)
  await page.screenshot({path:'.local-only/'+world+'-'+width+'.png'})
  await page.evaluate(()=>window.controller.show())
  assert.equal(await page.locator('.neighborList li').count(),5)
  const roster=await page.locator('.neighborList strong').allTextContents()
  assert.deepEqual(roster,world==='gang-park-park-min'?['도담','보리','마루','루루','호두']:['모모','냥콩','새봄','몽이','밤비'])
  await page.locator('.neighborList .visit').first().click()
  assert.equal(await page.locator('#neighborName').textContent(),roster[0])
  assert.ok((await page.locator('.neighborLine').textContent()).length>12)
  assert.equal(await page.locator('.neighborActions .houseVisit').count(),1)
  await page.screenshot({path:'.local-only/'+world+'-dialog-'+width+'.png'})
  assert.deepEqual(errors,[])
  await page.close()
  console.log(world,width,height,'five animal residents / real neighbor controller dialogue and house action PASS')
 }
}finally{await browser.close()}