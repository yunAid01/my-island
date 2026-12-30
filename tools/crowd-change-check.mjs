// People and pets come, go, change clothes, sit, swim, ride and take up tools. In the
// very first frame after each change the shared draw has to match the ordinary one.
// Use: node tools/crowd-change-check.mjs [steps] [seed]
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'
const steps=Number(process.argv[2]??60),seed=Number(process.argv[3]??7),dir='.local-only/crowd-batch';await mkdir(dir,{recursive:true})
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {friend} from './src/render/people/friends.ts'
import {petModel} from './src/render/pets/pet-model.ts'
import {dressPlayer} from './src/render/player-clothes.ts'
import {clothes} from './src/world/wardrobe/player-clothes.ts'
import {petClothes} from './src/world/pets/pet-clothes.ts'
import {daylight} from './src/render/sky/daylight.ts'
import {crowdBatch} from './src/render/crowd-batch/index.ts'
import {drawSavings} from './src/render/draw/draw-savings.ts'
const W=640,H=400,renderer=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true}),scene=new T.Scene()
renderer.setSize(W,H);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;document.body.append(renderer.domElement)
scene.background=new T.Color(0x96e3ec);const light=daylight(scene,1024);light.sun.shadow.autoUpdate=true
drawSavings(renderer,light.sun.shadow,light.sun)
const floor=new T.Mesh(new T.PlaneGeometry(60,60).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0xa8d870}));floor.receiveShadow=true;scene.add(floor)
light.update('home',new T.Vector3(),false,1)
const camera=new T.PerspectiveCamera(40,W/H,.1,200),crowd=crowdBatch(renderer,scene),gl=renderer.getContext()
camera.position.set(0,3.2,9.5);camera.lookAt(0,.7,-1)
let s=${seed};const random=()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/2**32,pick=list=>list[Math.floor(random()*list.length)]
const kinds=['tiger','dragon','boksul','curl','wawa','park'],tools=['','sword','spear','rod','net','hoe','axe'],crew=[],zoo=[]
let clock=1000,worn=0,suit=0;performance.now=()=>clock
const seat=(r,i,z)=>{r.position.set((i-2)*1.75,0,z);r.rotation.y=i*.5-1}
const come=i=>{const f=friend(scene,random()<.5);crew[i]=f;seat(f.root,i,-.8)},adopt=i=>{const p=petModel(scene,pick(kinds));zoo[i]=p;seat(p.root,i,1.2)}
for(let i=0;i<5;i++){come(i);adopt(i)}
const poses={
 stand:f=>f.animate(clock/1000,0,random()<.4,0,pick(tools)),walk:f=>f.animate(clock/1000,1,false,.05,pick(tools)),
 swim:f=>f.swim(clock/1000,true),slide:f=>f.slide(clock/1000),ride:f=>f.ridePose(clock/1000,new T.Quaternion()),
 cards:f=>f.holdCards(clock/1000,.1,.1,.5),carry:f=>{f.animate(clock/1000,1,false,.05);f.cradle()},
 play:f=>{f.animate(clock/1000,0,false);f.play(pick(['picnic','chair','swing','sled','bounce','bubbles']),clock/1000,1.2,0)}
}
const changes={
 swap:i=>{crew[i].root.removeFromParent();come(i);return 'somebody else'},
 dress:i=>{const n=worn++*37%clothes.length;dressPlayer(crew[i].root,n,random()<.5?n:0);return 'clothes '+n+' '+clothes[n].id},
 pet:i=>{zoo[i].root.removeFromParent();adopt(i);return 'another pet'},
 suit:i=>{const n=suit++*7%petClothes.length;if(!petClothes[n])return '';zoo[i].dress('shop-'+n);return 'pet clothes '+n},
 hide:i=>{crew[i].root.visible=!crew[i].root.visible;return 'in or out of a house'},
 order:()=>{for(const r of [...crew,...zoo].map(o=>o.root).sort(()=>random()-.5))scene.add(r);return 'another order'},
 scale:i=>{zoo[i].root.scale.setScalar(.5+random());return 'grown or shrunk'},
 pose:i=>{const name=pick(Object.keys(poses));poses[name](crew[i]);return name}
}
const read=()=>{const a=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,a);return a},shadow=()=>light.sun.shadow.getFrustum()
const nap=ms=>new Promise(ok=>setTimeout(ok,ms)),draw=()=>crowd(camera,shadow(),()=>renderer.render(scene,camera))
window.warm=async()=>{for(let i=0;i<40;i++){draw();await nap(30)}}
window.step=async n=>{
 clock+=370;const done=[],each=Object.keys(changes)
 // Each change comes round in turn, with a few others at the same moment.
 for(const name of [each[n%each.length],pick(each),pick(each),'pose'])done.push(changes[name](Math.floor(random()*5)))
 for(const p of zoo)p.move(clock/1000,random()<.5?.6:0,.02)
 await nap(20)
 renderer.info.autoReset=false;renderer.info.reset();draw();const together=read(),after=renderer.info.render.calls,b=renderer.domElement.toDataURL()
 renderer.info.reset();renderer.render(scene,camera);const alone=read(),before=renderer.info.render.calls
 // The left horn of a dragon is a mirrored copy: drawn alone it shows its dark inside, together its outside.
 let off=0;for(let i=0;i<alone.length;i+=4)if(Math.max(...[0,1,2].map(k=>Math.abs(alone[i+k]-together[i+k])))>8)off++
 return {done:done.join(', '),before,after,off,shots:off>${640*400*.002}?[b,renderer.domElement.toDataURL()]:undefined}
}
`,loader:'ts'},bundle:true,write:false,format:'iife',external:[]})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage(),errors=[],bad=[];let before=0,after=0,worst=0
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(/THREE|error/i.test(m.text())&&!/not supported/.test(m.text()))errors.push(m.text())})
 await page.setContent('<body>');await page.addScriptTag({content:outputFiles[0].text});await page.evaluate(()=>window.warm())
 for(let n=0;n<steps;n++){
  const r=await page.evaluate(n=>window.step(n),n);before+=r.before;after+=r.after;worst=Math.max(worst,r.off)
  if(r.shots){bad.push(n+': '+r.done+' '+r.off);for(const [i,s] of r.shots.entries())await writeFile(`${dir}/change-${n}-${i?'alone':'together'}.png`,Buffer.from(s.split(',')[1],'base64'))}
 }
 console.log(JSON.stringify({steps,worst,before:Math.round(before/steps),after:Math.round(after/steps)}))
 assert.deepEqual(errors,[]);assert.deepEqual(bad,[],'the pictures match after every change')
}finally{await browser.close()}
