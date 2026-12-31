// Local contact sheets of the real field rigs. Usage: node tools/monster-review.mjs [label] [--extra | --new | --newest]
import {mkdir,writeFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'

const label=process.argv[2]??'monster'
const dir='.local-only/monsters'
await mkdir(dir,{recursive:true})
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {fieldRig} from './src/render/monsters/monster.ts'
import {newcomersReady} from './src/render/monsters/late-rigs.ts'
import {ids} from './src/world/land/terrain.ts'
import {wildMonster} from './src/world/monsters/roster.ts'
import {settle} from './src/world/talk/community.ts'
await newcomersReady()
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true})
renderer.setSize(640,506)
const scene=new T.Scene()
const sun=new T.DirectionalLight(0xffefdc,2.1),rim=new T.DirectionalLight(0xffeccf,1.4)
sun.position.set(-4,6,4)
rim.position.set(2,4,-4)
scene.add(sun,rim,new T.HemisphereLight(0xe6f5ff,0xffdbcb,1.65))
const rows=ids.slice(1).map(id=>(${process.argv.includes('--newest')?'[18,19,20,21]':process.argv.includes('--new')?'[14,15,16,17]':process.argv.includes('--extra')?'[5,6,7,8]':'[0,1,4,2]'}).map(slot=>{
 const rank=wildMonster(id,slot),model=new T.Group()
 const tick=fieldRig(model,id,rank)
 model.position.y=tick(.25,.35)
 const box=new T.Box3().setFromObject(model,true),center=box.getCenter(new T.Vector3())
 const name=rank.name??settle(id,17).wild[slot].name
 return {model,center,name}
}))
window.sheet=(mode,angle,width)=>{
 const canvas=document.createElement('canvas')
 const ctx=canvas.getContext('2d'),h=width*.88
 canvas.width=4*width
 canvas.height=8*h
 ctx.fillStyle='#f3f1e9'
 ctx.fillRect(0,0,canvas.width,canvas.height)
 scene.overrideMaterial=mode==='outline'?new T.MeshBasicMaterial({color:0x1b2934,side:2}):
  mode==='gray'?new T.MeshStandardMaterial({color:0xadacaa,side:2}):null
 rows.forEach((row,j)=>row.forEach(({model,center,name},i)=>{
  scene.add(model)
  const cam=new T.OrthographicCamera(-1,1,.79,-.79,.01,40)
  cam.position.set(Math.sin(angle)*8,2.6,Math.cos(angle)*8).add(center)
  cam.lookAt(center)
  cam.updateMatrixWorld()
  model.updateMatrixWorld()
  const v=new T.Vector3(),bounds=new T.Box3()
  model.traverseVisible(m=>{
   if(m.isMesh){
    const a=m.geometry.attributes.position
    for(let k=0;k<a.count;k++)bounds.expandByPoint(v.fromBufferAttribute(a,k).applyMatrix4(m.matrixWorld).applyMatrix4(cam.matrixWorldInverse))
   }
  })
  const size=bounds.getSize(v)
  cam.zoom=1.82/Math.max(1.95,size.x,size.y/.79)
  const offset=bounds.getCenter(v)
  cam.translateX(offset.x)
  cam.translateY(offset.y)
  cam.updateProjectionMatrix()
  renderer.render(scene,cam)
  const x=i*width,y=j*h
  if(j%2===1){ctx.fillStyle='#e1e8e6';ctx.fillRect(x,y,width,h)}
  ctx.drawImage(renderer.domElement,x,y,width,width*.79)
  ctx.fillStyle='#233b43'
  ctx.font='bold '+Math.round(width*.053)+'px Malgun Gothic'
  ctx.textAlign='center'
  ctx.fillText(name,x+.5*width,y+.837*width)
  scene.remove(model)
 }))
 return canvas.toDataURL()
}
`},bundle:true,write:false,format:'esm'})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage()
 page.on('pageerror',e=>console.error(e))
 await page.addScriptTag({content:outputFiles[0].text,type:'module'})
 await page.waitForFunction(()=>window.sheet)
 for(const [mode,angle,width] of [['color',.64,320],['front',0,220],['gray',1.57,200],['outline',3.14,160]]){
  const data=await page.evaluate(args=>window.sheet(...args),[mode,angle,width])
  await writeFile(dir+'/'+label+'-'+mode+'.png',Buffer.from(data.split(',')[1],'base64'))
 }
}finally{await browser.close()}
