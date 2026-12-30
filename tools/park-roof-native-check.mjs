import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
const source=process.argv[2]
if(!source)throw Error('Usage: node tools/park-roof-native-check.mjs optimized.gltf-or-glb')
const glb=await readFile(source)
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
 import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js'
 import {themePark} from './src/render/theme-park/theme-park.ts'
 import {selectGuestStorage} from './src/render/online/island-storage.ts'
 import {passInPage} from './tools/travel-pass.mjs'
 import {settlement} from './src/world/land/settlement.ts'
 import {parkClear} from './src/world/park/theme-park.ts'
 import {decodeBase64} from './src/render/atelier/binary-mesh.ts'
 selectGuestStorage(0)
 let clock=1e8,scene,camera
 const none=()=>{},inventory=settlement(null)
 const park=themePark({online:false,seat:()=>0,now:()=>clock,wearing:()=>0,avatar:none,inventory:()=>inventory,
  reset:none,begin:none,leave:none,save:none,locked:()=>false,openBait:none,openBoard:none})
 const renderer={render(s,c){scene=s;camera=c}},root=document.querySelector('#funfair')
 park.enter();root.querySelector('.act').click()
 function step(){clock+=50;park.frame(renderer,.05,[])}
 step();passInPage(step)
 const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 gl.setSize(innerWidth,innerHeight)
 const native=scene.getObjectByName('park-garden-roof-native')
 if(!native)throw Error('Native roof unavailable')
 window.compare=async(glb64)=>{
  await MeshoptDecoder.ready
  const bytes=decodeBase64(glb64),glb=(await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer,'')).scene
  glb.position.copy(native.position);scene.add(glb)
  let triangles=0;glb.traverse(o=>{if(o instanceof T.Mesh)triangles+=(o.geometry.index?.count??o.geometry.getAttribute('position').count)/3})
  let frames=0,maxStep=0
  root.querySelector('[data-park-go="18"]').click()
  while(!document.querySelector('#parkCard[open]')&&frames++<800){
   const a=park.point().position.clone();step();const p=park.point().position
   maxStep=Math.max(maxStep,p.distanceTo(a));if(!parkClear(p.x,p.z))throw Error('blocked step '+p.toArray())
  }
  if(frames>=800)throw Error('garden unreachable')
  document.querySelector('[data-garden-watch]').click();step()
  const canvas=document.createElement('canvas');canvas.width=gl.domElement.width;canvas.height=gl.domElement.height
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  function draw(useNative){
   glb.visible=!useNative;native.visible=useNative
   gl.render(scene,camera)
   const costs={calls:gl.info.render.calls,triangles:gl.info.render.triangles}
   const capture=gl.domElement.toDataURL('image/png').split(',')[1]
   ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(gl.domElement,0,0)
   const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data
   return {...costs,capture,pixels}
  }
  const before=draw(false),after=draw(true)
  let sum=0,max=0,differ=0
  for(let i=0;i<before.pixels.length;i+=4){
   const d=Math.max(...[0,1,2].map(k=>Math.abs(before.pixels[i+k]-after.pixels[i+k])))
   sum+=d;max=Math.max(max,d);if(d>8)differ++
  }
  const count=before.pixels.length/4
  delete before.pixels;delete after.pixels
  return {before,after,frames,maxStep,decodeMs:native.userData.decodeMs,glbTriangles:triangles,nativeTriangles:native.geometry.index.count/3,delta:{mean:sum/count,max,pixelsOver8:differ,total:count}}
 }
`,loader:'ts',resolveDir:process.cwd()},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
await mkdir('.local-only',{recursive:true})
try{
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  try{
   page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   await page.setContent('<body></body>');await page.addScriptTag({content:outputFiles[0].text})
   const result=await page.evaluate(base64=>window.compare(base64),glb.toString('base64'))
   for(const [key,name] of [['before','meshopt'],['after','native']]){
    await writeFile('.local-only/garden-roof-'+name+'-'+width+'.png',Buffer.from(result[key].capture,'base64'))
    delete result[key].capture
   }
   assert.equal(result.glbTriangles,result.nativeTriangles)
   assert.equal(result.after.triangles,result.before.triangles)
   assert.ok(result.after.calls<result.before.calls)
   assert.ok(result.maxStep<=.701)
   assert.ok(result.delta.mean<1,'unexpected rendering difference')
   assert.deepEqual(errors,[])
   console.log(width,JSON.stringify(result))
  }finally{await page.close()}
 }
}finally{await browser.close()}