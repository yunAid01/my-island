import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir,readFile,writeFile,stat} from 'node:fs/promises'
import assert from 'node:assert/strict'

const out='.local-only/material-pilot'
const png=out+'/wood-grain-128.png'
const bytes=(await stat(png)).size
const url='data:image/png;base64,'+(await readFile(png)).toString('base64')
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),loader:'ts',contents:`
 import * as T from 'three'
 import {dwelling} from './src/render/homes/dwellings.ts'
 import {daylight} from './src/render/sky/daylight.ts'
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 renderer.setSize(innerWidth,innerHeight)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 document.body.appendChild(renderer.domElement)
 const scene=new T.Scene();scene.background=new T.Color(0xd3e9f1)
 const lighting=daylight(scene,1024)
 const lot=new T.Group();scene.add(lot);dwelling(lot,'ice',0)
 const floor=new T.Mesh(new T.PlaneGeometry(20,20),new T.MeshStandardMaterial({color:0xd3e9f1}))
 floor.rotation.x=-Math.PI/2;floor.position.y=-.01;floor.receiveShadow=true;scene.add(floor)
 const target=new T.Vector3(0,1.65,0),size=5.4,aspect=innerWidth/innerHeight
 const camera=new T.OrthographicCamera(-size*aspect/2,size*aspect/2,size/2,-size/2,.01,100)
 // Maintain horizontal fit on the narrow screen.
 if(aspect<1){camera.left=-size/2;camera.right=size/2;camera.top=size/(2*aspect);camera.bottom=-size/(2*aspect);camera.updateProjectionMatrix()}
 camera.position.copy(target).add(new T.Vector3(size*.8,size*.65,size));camera.lookAt(target)
 lighting.update('ice',target,false,1,Date.parse('2026-12-24T03:00Z'))
 window.compare=async url=>{
  const texture=await new T.TextureLoader().loadAsync(url);texture.colorSpace=T.SRGBColorSpace
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter
  const patches=[]
  lot.traverse(o=>{
   if(o instanceof T.Mesh&&o.scale.x>2.9&&o.scale.y<.3&&o.scale.z>2.2&&o.geometry.getAttribute('uv')){
    const material=o.material.clone();material.map=texture
    // Compensate some average linear-albedo energy; retain subtle dark knots.
    material.color.multiplyScalar(1.20);material.needsUpdate=true
    patches.push({o,old:o.material,material})
   }
  })
  if(patches.length!==8)throw Error('Expected eight horizontal log courses: '+patches.length)
  function select(on){for(const p of patches)p.o.material=on?p.material:p.old}
  const measure=()=>{const start=performance.now();renderer.render(scene,camera);renderer.getContext().finish();return performance.now()-start}
  const a=[],b=[]
  select(false);measure();measure()
  select(true);measure();measure()
  for(let i=0;i<5;i++){
   for(const on of i%2?[true,false]:[false,true]){select(on);(on?b:a).push(measure())}
  }
  const median=times=>times.sort((x,y)=>x-y)[Math.floor(times.length/2)]
  function snap(on){
   select(on);renderer.render(scene,camera);renderer.getContext().finish()
   return {calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,image:renderer.domElement.toDataURL().split(',')[1]}
  }
  return {before:snap(false),after:snap(true),medianBefore:median(a),medianAfter:median(b),width:texture.image.width,height:texture.image.height,parts:patches.length}
 }
`},bundle:true,write:false,format:'iife'})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
try{
 const results=[]
 for(const [width,height] of [[720,520],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
  await page.setContent('<body style="margin:0"></body>')
  await page.addScriptTag({content:outputFiles[0].text})
  const result=await page.evaluate(url=>window.compare(url),url)
  assert.deepEqual(errors,[])
  for(const phase of ['before','after']){
   await writeFile(out+'/ice-'+width+'-'+phase+'.png',Buffer.from(result[phase].image,'base64'))
   delete result[phase].image
  }
  assert.equal(result.before.calls,result.after.calls)
  assert.equal(result.before.triangles,result.after.triangles)
  results.push({viewport:[width,height],...result})
  await page.close()
 }
 await writeFile(out+'/material-metrics.json',JSON.stringify({bytes,results},null,2))
 console.log(JSON.stringify({bytes,results}))
}finally{await browser.close()}
