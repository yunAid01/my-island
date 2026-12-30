import {build} from 'esbuild'
import {chromium} from 'playwright'
const {outputFiles}=await build({stdin:{contents:`
import * as T from 'three'
import {landscape} from './src/render/land/land.ts'
import {townFront} from './src/render/town-fronts/town-fronts.ts'
import {openHill} from './src/render/highland/index.ts'
import {span,rise} from './src/world/harbor/harbor.ts'
import {windowGlow} from './src/render/parts/window-glow.ts'
import {daylight} from './src/render/sky/daylight.ts'
const gl=new T.WebGLRenderer({antialias:true});gl.setPixelRatio(1);gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;document.body.style.margin='0';document.body.append(gl.domElement)
const scene=new T.Scene(),home=new T.Group();scene.background=new T.Color(0x96e3ec);scene.add(home);home.scale.set(span,rise,span)
const sun=daylight(scene,1024);const tick=landscape(home,'home',0);townFront(home,'mine');openHill(home)
const camera=new T.PerspectiveCamera(46,1,.1,300)
window.shoot=(w,h,night)=>{
 gl.setSize(w,h);camera.aspect=w/h;camera.fov=w<h?74:46;camera.updateProjectionMatrix()
 camera.position.set(w<h?3:5,w<h?8:6.7,w<h?-25:-30);camera.lookAt(w<h?7:10,2.8,-54)
 sun.update('home',new T.Vector3(10,2,-48),false,4,Date.UTC(2026,11,27,night?13:4))
 windowGlow(night?1:0);tick(12.4);gl.render(scene,camera)
 window.metrics={calls:gl.info.render.calls,triangles:gl.info.render.triangles}
}
`,loader:'ts',resolveDir:process.cwd()},bundle:true,format:'iife',write:false,logLevel:'error'})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
try{
 for(const [label,width,height] of [['pc',1280,720],['mobile',390,844]]){
  const page=await browser.newPage({viewport:{width,height}});page.on('pageerror',e=>console.error('ERROR',e.message))
  await page.setContent('<!doctype html><body></body>');await page.addScriptTag({content:outputFiles[0].text})
  for(const night of [false,true]){await page.evaluate(([w,h,n])=>window.shoot(w,h,n),[width,height,night]);await page.waitForTimeout(300);await page.evaluate(([w,h,n])=>window.shoot(w,h,n),[width,height,night]);console.log(label,night,await page.evaluate(()=>window.metrics));await page.screenshot({path:`.local-only/mine/${process.argv[2]}-${label}-${night?'night':'day'}.png`})}
  await page.close()
 }
}finally{await browser.close()}
