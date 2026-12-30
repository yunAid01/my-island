// People, pets and monsters drawn part by part and then drawn together: the two
// pictures have to match, by day, up close and with a mirrored, stretched pose.
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'
const dir='.local-only/crowd-batch';await mkdir(dir,{recursive:true})
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {friend} from './src/render/people/friends.ts'
import {petModel} from './src/render/pets/pet-model.ts'
import {neighborModel} from './src/render/residents/visual/neighbor-model.ts'
import {residents} from './src/world/residents/roster/neighbors.ts'
import {siruModel} from './src/render/residents/visual/siru.ts'
import {fieldRig} from './src/render/monsters/monster.ts'
import {fieldMonster} from './src/world/monsters/field-monsters.ts'
import {daylight} from './src/render/sky/daylight.ts'
import {crowdBatch} from './src/render/crowd-batch/index.ts'
const renderer=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true}),scene=new T.Scene()
renderer.setSize(960,600);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;document.body.append(renderer.domElement)
scene.background=new T.Color(0x96e3ec);const light=daylight(scene,1024);light.sun.shadow.autoUpdate=true
const floor=new T.Mesh(new T.PlaneGeometry(60,60).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0xa8d870}));floor.receiveShadow=true;scene.add(floor)
const roots=[]
for(const park of [false,true,false,true]){const f=friend(scene,park);f.animate(1.3+roots.length,1,park,.02,park?'rod':'sword');roots.push(f.root)}
for(const id of ['tiger','dragon','boksul','curl','wawa','park']){const p=petModel(scene,id);p.move(2.1,.6,.016);roots.push(p.root)}
for(const s of residents[0].slice(0,3)){const h=new T.Group();scene.add(h);neighborModel(h,s);roots.push(h)}
{const h=new T.Group();scene.add(h);siruModel(h);roots.push(h)}
for(const slot of [0,1]){const h=new T.Group();scene.add(h);fieldRig(h,'lava',fieldMonster('lava',slot))(.25,.35);roots.push(h)}
roots.forEach((r,i)=>{r.position.x=(i%6-2.5)*2;r.position.z=Math.floor(i/6)*-2.4;r.rotation.y=i*.35-.8})
roots[4].scale.x*=-1
// The same animals in another order: every place in a pool changes hands.
window.shuffle=()=>{for(const r of [...roots].reverse())scene.add(r)}
light.update('home',new T.Vector3(),false,1)
const camera=new T.PerspectiveCamera(40,1.6,.1,200)
const crowd=crowdBatch(renderer,scene),gl=renderer.getContext()
const read=()=>{const a=new Uint8Array(960*600*4);gl.readPixels(0,0,960,600,gl.RGBA,gl.UNSIGNED_BYTE,a);return a}
const nap=ms=>new Promise(ok=>setTimeout(ok,ms))
window.look=async(x,y,z,tz)=>{
 camera.position.set(x,y,z);camera.lookAt(0,.8,tz)
 renderer.info.autoReset=false
 renderer.info.reset();renderer.render(scene,camera);const alone=read(),before=renderer.info.render.calls,shotA=renderer.domElement.toDataURL()
 for(let i=0;i<40;i++){crowd(camera,light.sun.shadow.getFrustum(),()=>renderer.render(scene,camera));await nap(60)}
 renderer.info.reset();crowd(camera,light.sun.shadow.getFrustum(),()=>renderer.render(scene,camera));const together=read(),after=renderer.info.render.calls,shotB=renderer.domElement.toDataURL()
 let off=0,worst=0
 for(let i=0;i<alone.length;i+=4){const d=Math.max(...[0,1,2].map(k=>Math.abs(alone[i+k]-together[i+k])));if(d>6)off++;worst=Math.max(worst,d)}
 const left=[];scene.traverse(o=>{if(o.layers.mask!==1)left.push(o.name)})
 return {before,after,off,worst,left:left.length,shots:[shotA,shotB]}
}
`,loader:'ts'},bundle:true,write:false,format:'iife'})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(/THREE|error/i.test(m.text())&&!/not supported/.test(m.text()))errors.push(m.text())})
 await page.setContent('<body>');await page.addScriptTag({content:outputFiles[0].text})
 for(const [name,at] of Object.entries({far:[0,4,13,-2],near:[-2,1.6,4.4,-1],shuffled:[-2,1.6,4.4,-1]})){
  if(name==='shuffled')await page.evaluate(()=>window.shuffle())
  const {shots,...seen}=await page.evaluate(a=>window.look(...a),at)
  for(const [i,s] of shots.entries())await writeFile(`${dir}/${name}-${i?'together':'alone'}.png`,Buffer.from(s.split(',')[1],'base64'))
  console.log(name,JSON.stringify(seen))
  if(process.env.LOOK)continue
  assert.equal(seen.left,0,'every part is given back');assert.ok(seen.after<seen.before/3,'far fewer draws')
  assert.ok(seen.off<960*600*.002,'the pictures match')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
