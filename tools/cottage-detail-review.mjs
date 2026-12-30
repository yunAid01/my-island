
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
const label=process.argv[2]||'candidate'
if(!/^[a-zA-Z0-9_-]+$/.test(label))throw Error('Invalid review label')
const compiled=await build({stdin:{resolveDir:process.cwd(),loader:'ts',contents:`
import * as T from 'three'
import {residents} from './src/world/residents/roster/neighbors.ts'
import {neighborModel} from './src/render/residents/visual/neighbor-model.ts'
import {friend} from './src/render/people/friends.ts'
import {visitScene} from './src/render/residents/home/cottage-visit.ts'
const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
document.body.append(gl.domElement)
window.capture=(id,width,height,hour)=>{
 const saved=Date.now
 Date.now=()=>Date.UTC(2026,11,25,hour-9,0)
 const outside=new T.Scene(),owner=neighborModel(outside,residents.find(([r])=>r.id===id)[0]),actor=friend(new T.Scene(),false)
 const room=visitScene(owner,actor,id)
 gl.setSize(width,height)
 room.frame(1,.05,0,0,width,height)
 gl.render(room.scene,room.camera)
 const metrics={calls:gl.info.render.calls,triangles:gl.info.render.triangles,textures:gl.info.memory.textures,image:gl.domElement.toDataURL().split(',')[1]}
 room.dispose();Date.now=saved;return metrics
}
`},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
const out='.local-only/cottage-detail/'+label
await mkdir(out,{recursive:true})
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 await page.setContent('<body style="margin:0"></body>')
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.addScriptTag({content:compiled.outputFiles[0].text})
 const report={}
 for(const id of ['kang','park-pup','min','hyoseon','hyerin'])for(const [w,h,hour] of [[1280,720,5],[390,844,15]]){
  const {image,...metrics}=await page.evaluate(([id,w,h,hour])=>window.capture(id,w,h,hour),[id,w,h,hour])
  const key=id+'-'+w+'-'+hour;report[key]=metrics;await writeFile(out+'/'+key+'.png',Buffer.from(image,'base64'))
 }
 if(errors.length)throw Error(errors.join('\n'))
 await writeFile(out+'/metrics.json',JSON.stringify(report,null,2))
 console.log(JSON.stringify(report))
}finally{await browser.close()}
