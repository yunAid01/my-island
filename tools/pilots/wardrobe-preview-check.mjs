// Actual tailor menu + existing avatar; standalone synthetic inventory, no real saves.
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright'
const output=resolve('.local-only/wardrobe-pilot')
await mkdir(output,{recursive:true})
await writeFile(resolve(output,'entry.ts'),`
import * as T from 'three'
import {tailorMenu} from '../../src/render/wardrobe/tailor-menu.ts'
import {settlement} from '../../src/world/land/settlement.ts'
import {runningShopPilot,wardrobeCabinet} from '../../src/render/people/running-gear-pilot.ts'
import {previewStage} from '../../src/render/draw/preview-stage.ts'
import {fitOutfit} from '../../src/render/wardrobe/outfit-framing.ts'
import {daylight} from '../../src/render/sky/daylight.ts'
const stock=settlement(null);stock.miles=2000
const tailor=tailorMenu(null,()=>0,stock,()=>{},()=>{},()=> 'hyoseon')
const buttons=document.getElementById('controls')
function btn(text,fn){const b=document.createElement('button');b.textContent=text;b.onclick=fn;buttons.append(b)}
btn('옷집 열기',()=>tailor.show(false,119))
btn('집 옷장 열기',()=>tailor.show(true))
const model=document.getElementById('model')
const scene=new T.Scene();scene.background=new T.Color(0xc6dfe5);daylight(scene,256)
const camera=new T.OrthographicCamera(-4,4,4,-4,.05,30)
const stage=previewStage(800,800);stage.mount(model)
let shown
function show(next){
 if(shown)shown.removeFromParent()
 shown=next;scene.add(shown);shown.rotation.y=-.37
 scene.background=new T.Color(0xc6dfe5);camera.up.set(0,1,0);fitOutfit(shown,camera);stage.render(scene,camera);model.replaceChildren(stage.canvas)
}
btn('러닝 상점 모델',()=>show(runningShopPilot())
window.showSix=()=>{
 const six=document.createElement('canvas');six.width=780;six.height=520;
 const ctx=six.getContext('2d');ctx.fillStyle='#eae4d4';ctx.fillRect(0,0,780,520)
 shown.rotation.y=0;const bounds=new T.Box3().setFromObject(shown),center=bounds.getCenter(new T.Vector3());const radius=bounds.getSize(new T.Vector3()).length()*.56;
 for(const [i,[name,x,y,z]] of [['front',0,0,1],['right',1,0,0],['back',0,0,-1],['left',-1,0,0],['top',0,1,0],['bottom',0,-1,0]].entries()){
  camera.left=-radius;camera.right=radius;camera.top=radius;camera.bottom=-radius;
  camera.position.copy(center).addScaledVector(new T.Vector3(x,y,z),10);camera.up.set(0,y?0:1,y?-1:0);camera.lookAt(center);camera.updateProjectionMatrix();stage.render(scene,camera)
  const ox=(i%3)*260,oy=Math.floor(i/3)*260;ctx.drawImage(stage.snapshot(232),ox+14,oy+4);ctx.fillStyle='#50493d';ctx.font='bold 16px system-ui';ctx.fillText(name.toUpperCase(),ox+15,oy+253)
 }
 six.id='six';model.replaceChildren(six)
})
btn('개인 옷장 모델',()=>show(wardrobeCabinet()))
show(runningShopPilot())
window.showSix=()=>{
 const six=document.createElement('canvas');six.width=780;six.height=520;
 const ctx=six.getContext('2d');ctx.fillStyle='#eae4d4';ctx.fillRect(0,0,780,520)
 shown.rotation.y=0;const bounds=new T.Box3().setFromObject(shown),center=bounds.getCenter(new T.Vector3());const radius=bounds.getSize(new T.Vector3()).length()*.56;
 for(const [i,[name,x,y,z]] of [['front',0,0,1],['right',1,0,0],['back',0,0,-1],['left',-1,0,0],['top',0,1,0],['bottom',0,-1,0]].entries()){
  camera.left=-radius;camera.right=radius;camera.top=radius;camera.bottom=-radius;
  camera.position.copy(center).addScaledVector(new T.Vector3(x,y,z),10);camera.up.set(0,y?0:1,y?-1:0);camera.lookAt(center);camera.updateProjectionMatrix();stage.render(scene,camera)
  const ox=(i%3)*260,oy=Math.floor(i/3)*260;ctx.drawImage(stage.snapshot(232),ox+14,oy+4);ctx.fillStyle='#50493d';ctx.font='bold 16px system-ui';ctx.fillText(name.toUpperCase(),ox+15,oy+253)
 }
 six.id='six';model.replaceChildren(six)
}
`)
await build({entryPoints:[resolve(output,'entry.ts')],outfile:resolve(output,'bundle.js'),bundle:true,format:'iife',logLevel:'warning'})
await writeFile(resolve(output,'index.html'),'<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#ebe5d1;font-family:system-ui;color:#524538}header{padding:10px;text-align:center}button{padding:8px 12px;margin:4px;border:0;background:#fff6d9;border-radius:8px}#model{display:grid;place-items:center}#model canvas{width:min(90vw,80vh);height:auto;max-width:100%}</style><header><strong>로컬 시범 · 합성 소유권 / 실제 캐릭터 모델</strong><div id="controls"></div></header><main id="model"></main><script src="bundle.js"></script>')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1000,height:720}})
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL(resolve(output,'index.html')).href)
 await page.getByRole('button',{name:'러닝 상점 모델'}).click()
 await page.screenshot({path:resolve(output,'running-shop.png')})
 await page.evaluate(()=>window.showSix());await page.locator('#six').screenshot({path:resolve(output,'shop-six.png')})
 await page.getByRole('button',{name:'개인 옷장 모델'}).click()
 await page.screenshot({path:resolve(output,'wardrobe-model.png')})
 await page.getByRole('button',{name:'옷집 열기'}).click()
 await page.locator('#tailorMenu .glass canvas').waitFor()
 await page.locator('#tailorMenu [data-look="119"] i canvas').waitFor({timeout:9000})
 await page.getByRole('button',{name:'러닝화·안경 미리보기'}).click()
 const front=await page.locator('#tailorMenu .glass canvas').evaluate(c=>c.toDataURL())
 await page.screenshot({path:resolve(output,'outfit-front.png')})
 await page.getByRole('button',{name:'캐릭터 90도 돌리기'}).click()
 await page.getByRole('button',{name:'캐릭터 90도 돌리기'}).click()
 const back=await page.locator('#tailorMenu .glass canvas').evaluate(c=>c.toDataURL())
 assert.notEqual(front,back)
 await page.screenshot({path:resolve(output,'outfit-back.png')})
 await page.getByRole('button',{name:'구매하기',exact:true}).click()
 await page.getByRole('button',{name:'구매 확정',exact:true}).click()
 await page.getByRole('button',{name:'닫기',exact:true}).click()
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.wardrobe.v1.0')))
 assert(saved.owned.includes(119));assert.equal(saved.wearing,119)
 await page.setViewportSize({width:390,height:844})
 await page.getByRole('button',{name:'집 옷장 열기'}).click()
 await page.locator('#tailorTitle').getByText('내 옷장').waitFor()
 assert.equal(await page.locator('#tailorMenu [data-look="119"]').getAttribute('aria-pressed'),'true')
 await page.screenshot({path:resolve(output,'closet-mobile.png')})
 assert.deepEqual(errors,[])
 console.log('actual outfit UI, full frame rotation, synthetic purchase/owned closet, mobile and shop model PASS')
}finally{await browser.close()}
