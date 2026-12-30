import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
const label=process.argv[2]||'candidate'
if(!/^[a-zA-Z0-9_-]+$/.test(label))throw Error('Invalid review label')
const result=await build({stdin:{resolveDir:process.cwd(),loader:'ts',contents:`
import * as T from 'three'
import {fishingPool} from './src/render/sea/pond.ts'
import {dwelling} from './src/render/homes/dwellings.ts'
import {basins} from './src/world/land/basins.ts'
import {span,rise} from './src/world/harbor/harbor.ts'
import {daylight} from './src/render/sky/daylight.ts'
import {cottage} from './src/render/plaza/village.ts'
const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
gl.setSize(innerWidth,innerHeight)
gl.shadowMap.enabled=true
gl.shadowMap.type=T.PCFSoftShadowMap
document.body.append(gl.domElement)
const colors={home:0x92bd62,amazon:0x7cae59,ice:0xd3e9f1,lava:0x645960,desert:0xd8b27a,squirrel:0xcdb270,sky:0xb9d8e9,moon:0x837eb7,deep:0x6b86a9}
window.capture=(id,kind)=>{
 const scene=new T.Scene()
 scene.background=new T.Color(0xdde6db)
 const light=daylight(scene,1024)
 const target=new T.Vector3()
 let size=5
 if(kind==='pond'){
  const b=basins.find(b=>b.id===id)
  const g=new T.Group();scene.add(g);g.scale.set(span,rise,span)
  fishingPool(g,id,0)(4.2)
  target.set(b.x,b.y,b.z);size=b.r*2.9
  const floor=new T.Mesh(new T.PlaneGeometry(size*4,size*4),new T.MeshStandardMaterial({color:colors[id]}))
  floor.rotation.x=-Math.PI/2;floor.position.set(b.x,b.y-.13,b.z);floor.receiveShadow=true;scene.add(floor)
 }else{
  const g=new T.Group();scene.add(g)
  if(id==='home')cottage(g,0,0);else dwelling(g,id,0)
  const floor=new T.Mesh(new T.PlaneGeometry(12,12),new T.MeshStandardMaterial({color:colors[id]}))
  floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;floor.position.y=-.01;scene.add(floor);target.y=1.65;size=5.4
 }
 const aspect=innerWidth/innerHeight
 const camera=new T.OrthographicCamera(-size*aspect/2,size*aspect/2,size/2,-size/2,.01,300)
 camera.position.copy(target).add(new T.Vector3(size*.72,size*.84,size*1.0));camera.lookAt(target)
 light.update(id,target,false,1,Date.parse('2026-12-24T03:00Z'))
 gl.render(scene,camera)
 return {calls:gl.info.render.calls,triangles:gl.info.render.triangles,image:gl.domElement.toDataURL().split(',')[1]}
}
`},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
const out='.local-only/island-art/'+label
await mkdir(out,{recursive:true})
try{
 const page=await browser.newPage({viewport:{width:720,height:520}})
 await page.setContent('<body style="margin:0"></body>')
 await page.addScriptTag({content:result.outputFiles[0].text})
 const report={},errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 page.on('console',message=>{if(message.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(message.text()))errors.push(message.text())})
 for(const id of ['home','amazon','ice','lava','desert','sky','moon','squirrel','deep'])for(const kind of ['pond','house']){
  const {image,...metrics}=await page.evaluate(([id,kind])=>window.capture(id,kind),[id,kind])
  const name=id+'-'+kind;report[name]=metrics
  await writeFile(out+'/'+name+'.png',Buffer.from(image,'base64'))
 }
 if(errors.length)throw Error(errors.join('\n'))
 await writeFile(out+'/metrics.json',JSON.stringify(report,null,2))
 console.log(JSON.stringify(report))
}finally{await browser.close()}
