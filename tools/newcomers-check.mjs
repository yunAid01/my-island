import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
// Portraits of every newcomer beside the residents who were sketched first:
// node tools/newcomers-check.mjs [island,island]
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {islandFolk} from './src/render/people/island-folk.ts'
 import {townsfolk} from './src/render/residents/townsfolk/townsfolk.ts'
 import {cast} from './src/render/residents/newcomers/cast.ts'
 import {newcomer} from './src/render/residents/newcomers/newcomer.ts'
 const scene=new T.Scene();scene.background=new T.Color(0xf4efe2)
 scene.add(new T.HemisphereLight(0xfffbf0,0xb9ad8e,2.2));const sun=new T.DirectionalLight(0xffeccc,2.4);sun.position.set(-5,9,10);scene.add(sun)
 const floor=new T.Mesh(new T.PlaneGeometry(60,40),new T.MeshStandardMaterial({color:0xe4dcc4}));floor.rotation.x=-Math.PI/2;scene.add(floor)
 const step=new T.Mesh(new T.BoxGeometry(12,2.1,3),new T.MeshStandardMaterial({color:0xd8cdb0}));step.position.set(0,1.05,-4.6);scene.add(step)
 const lens=new T.PerspectiveCamera(20,innerWidth/innerHeight,.1,100)
 const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});gl.setSize(innerWidth,innerHeight);document.body.append(gl.domElement)
 let shown=[]
 window.stage=(id,yaw=0,acts)=>{
  for(const s of shown){scene.remove(s.model);s.release?.()}
  shown=[]
  const place=(model,perform,x,z,release,act)=>{scene.add(model);model.position.set(x,z?2.1:0,z);model.rotation.y=yaw;for(let k=0;k<50;k++)perform(4+k*.04,x,z,yaw,0,false,0,()=>0,0,act);shown.push({model,release})}
  if(!acts)for(let i=0;i<4;i++){const m=new T.Group();place(m,islandFolk(m,id,i)??townsfolk(m,id,i),(i-1.5)*2.5,-4.6)}
  cast[id].forEach((p,i)=>{const m=new T.Group(),{perform,release}=newcomer(m,p,i+1);place(m,perform,(i-2.5)*2.15,0,release,acts?.[i])})
  lens.position.set(0,3.6,20);lens.lookAt(0,2.2,-1.2);gl.render(scene,lens)
  let meshes=0,faces=0;for(const s of shown.slice(-6))s.model.traverse(o=>{if(o.isMesh){meshes++;faces+=o.geometry.index.count/3}})
  return {meshes,faces}
 }
`,loader:'ts',resolveDir:process.cwd()},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
await mkdir('.local-only',{recursive:true})
const islands=(process.argv[2]??'all')!=='all'?process.argv[2].split(','):['lava','ice','desert','amazon','sky','deep','moon','squirrel']
try{
 const page=await browser.newPage({viewport:{width:1500,height:860}}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.setContent('<style>body{margin:0}</style><body></body>');await page.addScriptTag({content:outputFiles[0].text})
 for(const id of islands){
  const size=await page.evaluate(id=>window.stage(id),id);await page.screenshot({path:'.local-only/new-'+id+'.png'})
  assert.ok(size.meshes<=6*14,id+' '+size.meshes);console.log(id,size.meshes+' meshes',Math.round(size.faces)+' triangles')
  if(process.argv[3]){await page.evaluate(id=>window.stage(id,2.6),id);await page.screenshot({path:'.local-only/new-'+id+'-back.png'})}
 }
 await page.evaluate(()=>window.stage('amazon',.5,['sit','talk','dance','look','stretch','read']));await page.screenshot({path:'.local-only/new-acts.png'})
 assert.deepEqual(errors,[]);console.log('PASS '+islands.length+' islands of newcomers')
}finally{await browser.close()}
