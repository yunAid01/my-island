import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
const label=process.argv[2]||'candidate'
if(!/^[a-zA-Z0-9_-]+$/.test(label))throw Error('Invalid label')
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),loader:'ts',contents:`
import * as T from 'three'
import {woodland,woodlandGeometry} from './src/render/woodland.ts'
import {woodlandData} from './src/render/woodland-data.ts'
import {breeze} from './src/render/breeze.ts'
import {landscape} from './src/render/land.ts'
import {daylight} from './src/render/daylight.ts'
import {homeHeight,groves} from './src/world/home.ts'
import {rise} from './src/world/harbor.ts'
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(innerWidth,innerHeight)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
document.body.appendChild(renderer.domElement)
window.windCheck=()=>{
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,innerWidth/innerHeight,.05,100)
 breeze(scene)(2.4)
 camera.position.set(14,6,8);camera.lookAt(10,1,1)
 renderer.render(scene,camera)
}
window.capture=(kind)=>{
 const scene=new T.Scene();scene.background=new T.Color(0xdee9d8)
 const lights=daylight(scene,1024)
 const root=woodland(scene),maple=root.getObjectByName('maple')
 const geometry=woodlandGeometry('maple')
 let extent,target,cameraOffset
 if(kind==='detail'){
  scene.remove(root)
  const hero=new T.Mesh(geometry,maple.material);hero.receiveShadow=hero.castShadow=true;scene.add(hero)
  const floor=new T.Mesh(new T.PlaneGeometry(50,50),new T.MeshStandardMaterial({color:0x91bd65}))
  floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor)
  target=new T.Vector3(0,4,0);extent=10.3;cameraOffset=new T.Vector3(15,10,18)
 }else{
  landscape(scene,'home',0)(2.4)
  const [x,z]=groves[2];target=new T.Vector3(x,homeHeight(x,z)+1.4,z)
  extent=7;cameraOffset=new T.Vector3(4.6,5.4,7.1)
 }
 const aspect=innerWidth/innerHeight
 const w=aspect<1?extent:extent*aspect,h=aspect<1?extent/aspect:extent
 const c=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.05,250)
 c.position.copy(target).add(cameraOffset);c.lookAt(target)
 lights.update('home',target,false,1,Date.parse('2026-12-24T03:00Z'))
 renderer.render(scene,c)
 return {calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,mapleTriangles:geometry.index.count/3,vertices:geometry.attributes.position.count,assetBase64Bytes:woodlandData.maple.length,image:renderer.domElement.toDataURL().split(',')[1]}
}
`},bundle:true,write:false,format:'iife'})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
const out='.local-only/maple-design/'+label
await mkdir(out,{recursive:true})
try{
 const metrics=[]
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
  await page.setContent('<body style="margin:0"></body>')
  await page.addScriptTag({content:outputFiles[0].text})
  for(const kind of ['detail','grove']){
   const {image,...stats}=await page.evaluate(kind=>window.capture(kind),kind)
   await writeFile(out+'/'+kind+'-'+width+'.png',Buffer.from(image,'base64'))
   metrics.push({kind,width,height,...stats})
  }
  await page.evaluate(()=>window.windCheck())
  if(errors.length)throw Error(errors.join('\n'))
  await page.close()
 }
 await writeFile(out+'/metrics.json',JSON.stringify(metrics,null,2));console.log(JSON.stringify(metrics))
}finally{await browser.close()}
