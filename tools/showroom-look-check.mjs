import {build} from 'esbuild'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const out=process.argv[2]??'.local-only/showroom-look'
await mkdir(out,{recursive:true})
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {furnitureShowroom} from './src/render/furniture/furniture-showroom.ts'
 import {showroomDisplay} from './src/world/furniture/furniture-showroom.ts'
 const now=Date.parse('2026-12-25T17:10:00+09:00')
 Date.now=()=>now
 const shop=furnitureShowroom(),scene=shop.scene
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 renderer.setPixelRatio(1)
 renderer.setSize(innerWidth,innerHeight)
 document.body.append(renderer.domElement)
 const camera=new T.PerspectiveCamera(42,innerWidth/innerHeight,.1,65)
 const mobile=camera.aspect<.85
 camera.position.set(mobile?1.2:2.1,mobile?21.4:12.5,mobile?23.2:14.1)
 camera.lookAt(0,.65,-.1);camera.updateProjectionMatrix()
 renderer.render(scene,camera)
 window.art={display:shop.display(),expected:showroomDisplay(now),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,textures:renderer.info.memory.textures}
`,resolveDir:process.cwd(),loader:'ts'},bundle:true,write:false,format:'iife'})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
try{
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
  await page.setContent('<body style="margin:0;overflow:hidden"></body>')
  await page.addScriptTag({content:outputFiles[0].text})
  const metrics=await page.evaluate(()=>window.art)
  assert.deepEqual(metrics.display,metrics.expected);assert.equal(metrics.display.length,6)
  assert.deepEqual(errors,[])
  await page.screenshot({path:out+'/'+width+'.png'})
  console.log(JSON.stringify({width,...metrics}))
  await page.close()
 }
}finally{await browser.close()}
