// Isolated, low-cost graphics smoke for photo studio. No production access or save keys.
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright'
const output=resolve('.local-only/photo-pilot')
await mkdir(output,{recursive:true})
const entry=`
import * as T from 'three'
import {photoStudio} from '../../src/app/photo-studio.ts'
const hud=document.getElementById('game'),renderer=new T.WebGLRenderer({antialias:true,canvas:document.querySelector('canvas')})
renderer.setSize(innerWidth,innerHeight)
const scene=new T.Scene();scene.background=new T.Color(0x9cd5e5)
const room=new T.Scene();room.background=new T.Color(0xffecd3)
for(const world of [scene,room]){
 world.add(new T.HemisphereLight(0xfff5df,0x7b8979,2.4))
 const ground=new T.Mesh(new T.BoxGeometry(12,.15,11),new T.MeshStandardMaterial({color:world===scene?0x95c67e:0xd4b184}));ground.position.y=-.08;world.add(ground)
}
const actor=new T.Group();scene.add(actor)
const body=new T.Mesh(new T.SphereGeometry(.42,18,12),new T.MeshStandardMaterial({color:0xdea4a8}));body.position.y=.66;body.scale.set(.78,1.15,.7);actor.add(body)
const head=new T.Mesh(new T.SphereGeometry(.44,20,16),new T.MeshStandardMaterial({color:0xf8d7bd}));head.position.y=1.35;actor.add(head)
for(const x of [-.15,.15]){
 const eye=new T.Mesh(new T.SphereGeometry(.046,12,8),new T.MeshStandardMaterial({color:0x5e4437}));eye.position.set(x,1.38,.40);actor.add(eye)
}
for(let i=0;i<7;i++){
 const tree=new T.Group();tree.position.set((i%2?1:-1)*3.2,0,(Math.floor(i/2)-1.6)*1.8);scene.add(tree)
 const trunk=new T.Mesh(new T.CylinderGeometry(.10,.16,1.4,10),new T.MeshStandardMaterial({color:0x925b42}));trunk.position.y=.7;tree.add(trunk)
 const leaves=new T.Mesh(new T.SphereGeometry(.7,14,10),new T.MeshStandardMaterial({color:0x78b994}));leaves.position.y=1.7;tree.add(leaves)
}
const cam=new T.PerspectiveCamera(50,innerWidth/innerHeight,.1,100);cam.position.set(4.5,2.8,6);cam.lookAt(0,.8,0)
let indoors=false
const scope=()=>({world:'synthetic-photo-pilot',seat:0,zone:indoors?'room':'home'})
const studio=photoStudio({scene,room,renderer,drawWorld:view=>renderer.render(scene,view),player:()=>actor,scope,ground:()=>0,canShoot:()=>!indoors&&!document.querySelector('dialog[open]'),ownRoom:()=>indoors,hud})
window.photoProbe={room:()=>{indoors=true},frame:()=>room.getObjectByName('local-photo-frame').visible}
renderer.setAnimationLoop(()=>{renderer.render(indoors?room:scene,cam);studio.afterFrame()})
`
await writeFile(resolve(output,'entry.ts'),entry)
await build({entryPoints:[resolve(output,'entry.ts')],outfile:resolve(output,'bundle.js'),bundle:true,format:'iife',logLevel:'warning'})
await writeFile(resolve(output,'index.html'),'<!doctype html><meta charset="utf-8"><style>body{margin:0;font-family:system-ui}#game{position:relative}canvas{display:block}</style><main id="game"><canvas></canvas></main><script src="bundle.js"></script>')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1000,height:690}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL(resolve(output,'index.html')).href)
 await page.getByRole('button',{name:'카메라 설치'}).click()
 await page.screenshot({path:resolve(output,'tripod.png')})
 await page.getByRole('button',{name:'3초 촬영'}).click()
 await page.getByText('사진을 앨범에 저장했어요!').waitFor({timeout:7000})
 await page.getByRole('button',{name:'사진관',exact:true}).click()
 await page.locator('.photoPilotGrid button').first().click()
 await page.getByPlaceholder('오늘의 추억 기록').fill('synthetic memory')
 await page.getByRole('button',{name:'사진관에 전시'}).click()
 await page.getByRole('button',{name:'집 액자 선택'}).click()
 await page.screenshot({path:resolve(output,'album.png')})
 await page.getByRole('button',{name:'닫기'}).click()
 await page.evaluate(()=>window.photoProbe.room())
 await page.waitForFunction(()=>window.photoProbe.frame())
 await page.screenshot({path:resolve(output,'home-frame.png')})
 const data=await page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.photos.v1.synthetic-photo-pilot.seat.0')))
 assert.equal(data.photos.length,1);assert.equal(data.photos[0].note,'synthetic memory')
 assert.equal(data.photos[0].exhibited,true);assert.equal(data.homeFrame,data.photos[0].id)
 assert.match(data.photos[0].image,/^data:image\/jpeg;base64,/)
 assert.deepEqual(errors,[])
 await page.reload();await page.getByRole('button',{name:'사진관',exact:true}).click()
 assert.equal(await page.locator('.photoPilotGrid button').count(),1)
 await page.setViewportSize({width:390,height:844})
 await page.reload()
 await page.getByRole('button',{name:'사진관',exact:true}).click()
 await page.locator('.photoPilotGrid button').first().click()
 await page.screenshot({path:resolve(output,'album-mobile.png')})
 console.log('local rendered photo, gallery, frame, and reload PASS')
}finally{await browser.close()}
