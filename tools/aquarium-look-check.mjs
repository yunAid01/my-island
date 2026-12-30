import {build} from 'esbuild'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const out=process.argv[2]??'.local-only/aquarium-look'
await mkdir(out,{recursive:true})
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {oceanGallery} from './src/render/fishing/aquarium/aquarium-gallery.ts'
 import {tankDesign} from './src/world/fishing/aquarium/aquarium-design.ts'
 import {fish} from './src/world/fishing/catalog/fishing.ts'
 const g=oceanGallery(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 renderer.setPixelRatio(1);renderer.setSize(innerWidth,innerHeight);document.body.append(renderer.domElement)
 const stock=['참돔','오로라가오리','청보리송사리'].map(name=>fish.find(f=>f.name===name)).filter(Boolean)
 window.renderAquarium=(light=0,t=4)=>{
  g.animate(t,innerWidth/innerHeight,{...tankDesign(null),light},stock,0,0,1)
  renderer.render(g.scene,g.camera)
  return {calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,textures:renderer.info.memory.textures,stock:stock.map(f=>f.name)}
 }
`,resolveDir:process.cwd(),loader:'ts'},bundle:true,write:false,format:'iife'})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
try{
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
  await page.setContent('<body style="margin:0;overflow:hidden"></body>')
  await page.addScriptTag({content:outputFiles[0].text})
  for(const light of [0,2]){
   const metrics=await page.evaluate(light=>window.renderAquarium(light),light)
   assert.equal(metrics.stock.length,3);assert.deepEqual(errors,[])
   await page.screenshot({path:out+'/'+width+'-'+light+'.png'})
   console.log(JSON.stringify({width,light,...metrics}))
  }
  await page.close()
 }
}finally{await browser.close()}
