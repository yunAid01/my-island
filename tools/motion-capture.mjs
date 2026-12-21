// Run from the repository root after installing the project's Playwright Chromium.
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

export async function capture(browser){
 const js=await build({entryPoints:['tools/motion-scene.mjs'],bundle:true,write:false,globalName:'Stage',format:'iife'})
 const page=await browser.newPage()
 try{
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',c=>{if(c.type()==='error')errors.push(c.text())})
  await page.addScriptTag({content:js.outputFiles[0].text})
  const {glb,sheet}=await page.evaluate(()=>window.Stage.study())
  assert.deepEqual(errors,[])
  const data=Buffer.from(glb,'base64')
  assert.equal(data.toString('ascii',0,4),'glTF')
  assert.equal(data.readUInt32LE(8),data.length)
  const doc=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)))
  assert.equal(doc.animations.length,1)
  assert.ok(doc.animations[0].channels.length>30)
  for(const {input} of doc.animations[0].samplers){
   assert.equal(doc.accessors[input].count,49,'Incomplete animation track')
  }
  for(const actor of ['Yun','Park','Boksul','Neighbor','Cloud hare','Magma']){
   assert.equal(doc.nodes.filter(o=>o.name?.startsWith(actor+'_')).length,1,actor)
  }
  assert.ok(doc.images.length>=2)
  const jpg=Buffer.from(sheet,'base64')
  assert.ok(jpg.length>24000)
  await mkdir('.local-only',{recursive:true})
  await writeFile('.local-only/motion.glb',data)
  if(process.env.GITHUB_ACTIONS==='true')await writeFile('motion.glb',data)
  await writeFile('screen-motion.jpg',jpg)
  console.log('Studio GLB',data.length,'bytes,',doc.animations[0].channels.length,'animated channels')
 }finally{await page.close()}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{await capture(browser)}finally{await browser.close()}
}
