import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir,readFile} from 'node:fs/promises'
// The big sister beside the first five, and a real talk through the real
// residents controller. Isolated: no online requests or real saves.
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {neighbors} from './src/render/residents/neighbors.ts'
 import {newcomersReady} from './src/render/residents/club/arrive.ts'
 import {neighborModel} from './src/render/residents/visual/neighbor-model.ts'
 import {sisterModel} from './src/render/residents/sister/model.ts'
 import {neighborProps} from './src/render/residents/visual/neighbor-props.ts'
 import {residents} from './src/world/residents/roster/neighbors.ts'
 import {sister,sisterAt,stops,staying} from './src/world/residents/sister/day.ts'
 const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});gl.setSize(innerWidth,innerHeight);gl.shadowMap.enabled=true;gl.domElement.style.cssText='position:fixed;inset:0';document.body.append(gl.domElement)
 const stage=()=>{const s=new T.Scene();s.background=new T.Color(0xf5efd8);const sun=new T.DirectionalLight(0xffedd6,3);sun.position.set(4,7,6);s.add(sun,new T.HemisphereLight(0xfff9e5,0x8cb0ae,2));return s}
 const lens=new T.PerspectiveCamera(32,innerWidth/innerHeight,.1,300)
 window.line=()=>{const s=stage();const all=[sister,...residents.map(v=>v[0])]
  all.forEach((spec,i)=>{const m=i?neighborModel(s,spec):sisterModel(s,spec);if(i)neighborProps(m,spec.prop);m.root.position.x=(i-2.5)*1.7;m.animate(1+i,0,false)})
  lens.position.set(0,2,innerWidth<500?36:14);lens.lookAt(0,1,0);gl.render(s,lens)}
 window.face=(talk,turn=-.05)=>{const s=stage(),m=sisterModel(s,sister);m.root.rotation.y=turn;for(let i=0;i<30;i++)m.animate(6+i*.03,0,false,talk);m.lean(1);lens.position.set(0,1.7,5.4);lens.lookAt(0,1.1,0);gl.render(s,lens)}
 const world=stage();let control,t,walked
 window.start=async()=>{await newcomersReady();control=neighbors(world,null,(x,z,done)=>{walked=[x,z];done()},()=>undefined,()=>{})}
 window.at=(i,plus=staying-10)=>{t=i*staying+plus;const s=sisterAt(t),p=new T.Vector3(s.x+1.7*Math.sin(s.yaw),0,s.z+1.7*Math.cos(s.yaw));let a;for(let k=0;k<60;k++){t+=.03;a=control.tick(t,p,true)}window.go=a?.run
  const q=sisterAt(t);lens.position.set(q.x+4*Math.sin(q.yaw+.5),2.4,q.z+4*Math.cos(q.yaw+.5));lens.lookAt(q.x,1.1,q.z);gl.render(world,lens);return a?.label}
 window.list=()=>control.show();window.walked=()=>walked;window.opened=()=>control.open()&&!!control.shot()
`,loader:'ts',resolveDir:process.cwd()},bundle:true,format:'iife',write:false})
const css=(await readFile('web/index.html','utf8')).match(/<style[^>]*>([\s\S]*?)<\/style>/)?.[1]??''
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
await mkdir('.local-only',{recursive:true})
try{
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.setContent('<!doctype html><html lang="ko"><meta charset="utf-8"><style>'+css+'</style><body><div id="game"></div></body></html>')
  await page.addScriptTag({content:outputFiles[0].text})
  const shot=name=>page.screenshot({path:'.local-only/sister-'+name+'-'+width+'.png'})
  await page.evaluate(()=>window.line());await shot('line')
  await page.evaluate(()=>window.face(false));await shot('face')
  await page.evaluate(()=>window.face(true));await shot('talking')
  for(const [name,turn] of [['side',1.2],['back',3],['ear',-.8]]){await page.evaluate(turn=>window.face(false,turn),turn);await shot(name)}
  await page.evaluate(()=>window.start())
  for(let i=0;i<4;i++){assert.match(await page.evaluate(i=>window.at(i),i),/^진주/);if(i===2){await page.evaluate(()=>window.at(2,100.6));await shot('cheers')}}
  await page.evaluate(()=>window.go());await page.waitForSelector('#earTalk[open]')
  assert.equal(await page.locator('#earName').textContent(),'진주');assert.ok(await page.evaluate(()=>window.opened()))
  await page.waitForTimeout(1200);await shot('dialog');await page.locator('#earTalk .away').click()
  await page.evaluate(()=>window.list());await page.waitForTimeout(400);await shot('list')
  await page.locator('.visitSister',{hasText:'진주'}).click();assert.equal((await page.evaluate(()=>window.walked())).length,2)
  assert.deepEqual(errors,[]);await page.close();console.log('PASS '+width)
 }
}finally{await browser.close()}
