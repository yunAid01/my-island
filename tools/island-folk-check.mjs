import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
// Lines the sketched residents up as on the owner's sheet, once standing and
// once in each everyday activity: node tools/island-folk-check.mjs
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {islandFolk} from './src/render/people/island-folk.ts'
 const scene=new T.Scene();scene.background=new T.Color(0xf4efe2)
 scene.add(new T.HemisphereLight(0xfffbf0,0xb9ad8e,2.2));const sun=new T.DirectionalLight(0xffeccc,2.4);sun.position.set(-5,9,10);scene.add(sun)
 const floor=new T.Mesh(new T.PlaneGeometry(40,40),new T.MeshStandardMaterial({color:0xe4dcc4}));floor.rotation.x=-Math.PI/2;scene.add(floor)
 const lens=new T.PerspectiveCamera(24,innerWidth/innerHeight,.1,100)
 const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});gl.setSize(innerWidth,innerHeight);document.body.append(gl.domElement)
 let cast=[]
 window.close=(n,side)=>{const c=cast[n],p=c.model.position;lens.position.set(p.x+side*.9,1.05,p.z+1.9);lens.lookAt(p.x+side*.2,.74,p.z);lens.fov=24;gl.render(scene,lens)}
 window.stage=(ids,acts,yaw=0,speed=0)=>{
  for(const c of cast)scene.remove(c.model)
  cast=ids.flatMap((id,row)=>[0,1,2,3].map(i=>{const model=new T.Group(),perform=islandFolk(model,id,i);scene.add(model);return {model,perform,i,row}}))
  for(const [n,c] of cast.entries()){
   const x=(c.i-1.5)*2.35+(ids.length>1?0:0),z=-c.row*4.2
   c.model.position.set(x,0,z);c.model.rotation.y=yaw
   for(let k=0;k<60;k++)c.perform(4+k*.04,x,z+(speed?k*.04*speed:0),yaw,speed,false,0,()=>0,0,acts?.[n%acts.length])
  }
  lens.position.set(0,ids.length>1?6.4:2,ids.length>1?17:15.5);lens.lookAt(0,ids.length>1?.4:1.15,ids.length>1?-2:0);gl.render(scene,lens)
 }
`,loader:'ts',resolveDir:process.cwd()},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
await mkdir('.local-only',{recursive:true})
try{
 const page=await browser.newPage({viewport:{width:1280,height:640}}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.setContent('<style>body{margin:0}</style><body></body>');await page.addScriptTag({content:outputFiles[0].text})
 const shots=[['desert',['desert']],['amazon',['amazon']],['desert-side',['desert'],undefined,.9],['amazon-side',['amazon'],undefined,.9],
  ['acts-a',['desert','amazon'],['sit','talk','dance','read','swing','pick','drill','gaze']],['acts-b',['lava','ice'],['fish','nap','stretch','look','talk','hear','dance','sit']],
  ['walk',['desert','amazon'],undefined,.7,.9]]
 for(const [name,...args] of shots){await page.evaluate(a=>window.stage(...a),args);await page.screenshot({path:'.local-only/folk-'+name+'.png'})}
 await page.evaluate(()=>window.stage(['desert']));for(const [n,side] of [[0,1],[1,-1]]){await page.evaluate(a=>window.close(...a),[n,side]);await page.screenshot({path:'.local-only/folk-hand-'+n+'.png'})}
 assert.deepEqual(errors,[]);console.log('PASS '+shots.length+' line-ups of the sketched residents')
}finally{await browser.close()}
