import {build} from 'esbuild'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
// Production geometry with simplified environment, no account or network.
// Capture the original code first, then run the candidate with baseline name.
const label=process.argv[2]||'candidate',baseline=process.argv[3]
if(!/^[a-zA-Z0-9_-]+$/.test(label)||(baseline&&!/^[a-zA-Z0-9_-]+$/.test(baseline)))throw Error('Invalid label')
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),loader:'ts',contents:`
import * as T from 'three'
import {landscape} from './src/render/land/land.ts'
import {daylight} from './src/render/sky/daylight.ts'
import {coast} from './src/world/homes/home.ts'
import {height} from './src/world/land/terrain.ts'
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(innerWidth,innerHeight)
document.body.appendChild(renderer.domElement)
window.capture=(id,kind)=>{
 const scene=new T.Scene();scene.background=new T.Color(0xc6ecf7)
 const lights=daylight(scene,1024)
 landscape(scene,id,0)(2.4)
 let x=0,z=0,extent=8
 if(id==='home'){x=3;z=coast(Math.atan2(1,3))-1.8}
 else{x=8;z=2}
 if(kind==='grass'){x=4;z=3;extent=6}
 const target=new T.Vector3(x,height(id,x,z,0),z)
 const aspect=innerWidth/innerHeight
 const w=aspect<1?extent:extent*aspect,h=aspect<1?extent/aspect:extent
 const c=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.05,250)
 c.position.copy(target).add(new T.Vector3(3.5,6,7.8));c.lookAt(target)
 lights.update(id,target,false,1,Date.parse('2026-12-24T03:00Z'))
 renderer.render(scene,c)
 return {calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,image:renderer.domElement.toDataURL().split(',')[1]}
}
`},bundle:true,write:false,format:'iife'})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
const out='.local-only/coast-surface/'+label
await mkdir(out,{recursive:true})
try{
 const metrics=[]
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
  await page.setContent('<body style="margin:0"></body>')
  await page.addScriptTag({content:outputFiles[0].text})
  for(const [id,kind] of [['home','coast'],['home','grass'],['amazon','coast'],['desert','coast'],['ice','coast'],['lava','coast']]){
   const {image,...stats}=await page.evaluate(([id,kind])=>window.capture(id,kind),[id,kind])
   await writeFile(out+'/'+id+'-'+kind+'-'+width+'.png',Buffer.from(image,'base64'))
   metrics.push({id,kind,width,height,...stats})
  }
  if(errors.length)throw Error(errors.join('\n'))
  await page.close()
 }
 await writeFile(out+'/metrics.json',JSON.stringify(metrics,null,2));console.log(JSON.stringify(metrics))
 if(baseline){
  const original=JSON.parse(await readFile('.local-only/coast-surface/'+baseline+'/metrics.json','utf8'))
  assert.deepEqual(metrics,original,'Shading-only pilot must not add geometry or draw calls')
 }
}finally{await browser.close()}
