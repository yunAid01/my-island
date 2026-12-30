// Pictures of single buildings, without the game around them:
//   node tools/building-studio.mjs <module> <export> <name> [distance] [height]
// Calls export(home) and looks at whatever it adds, by day and by night.
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
const [file,fn,name,far='14',up='3']=process.argv.slice(2)
const {outputFiles}=await build({stdin:{contents:`
import * as T from 'three'
import * as made from './${file}'
import {windowGlow} from './src/render/parts/window-glow.ts'
const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});gl.setSize(1280,720);gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;document.body.style.margin=0;document.body.append(gl.domElement)
const scene=new T.Scene(),home=new T.Group();scene.add(home);home.scale.set(2.8,2.8,2.8);let unit=home
import {span,rise} from './src/world/harbor/harbor.ts'
home.scale.set(span,rise,span)
const view=made['${fn}'](home);view?.tick?.(12.4,{x:-9.5,z:-44},{})
const sun=new T.DirectionalLight(0xffe8c8,3),sky=new T.HemisphereLight(0xfff9ee,0x8fae7a,1.7);sun.position.set(-9,17,13);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16});scene.add(sun,sky,sun.target)
const lens=new T.PerspectiveCamera(34,1280/720,.1,300),box=new T.Box3().setFromObject(home),c=box.getCenter(new T.Vector3());c.y=box.min.y
const floor=new T.Mesh(new T.CircleGeometry(40,40).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x8fb765}));floor.receiveShadow=true;floor.position.set(c.x,-.01,c.z);scene.add(floor);sun.position.add(c);sun.target.position.copy(c)
let triangles=0;home.traverse(o=>{if(o.isMesh)triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1)})
window.facts={triangles:Math.round(triangles),size:box.getSize(new T.Vector3()).toArray().map(v=>+v.toFixed(2)),min:box.min.toArray().map(v=>+v.toFixed(2)),max:box.max.toArray().map(v=>+v.toFixed(2))}
window.shoot=(yaw,night)=>{windowGlow(night?1:0);sun.intensity=night?.25:3;sky.intensity=night?.5:1.7;scene.background=new T.Color(night?0x1c2847:0xcfe5ec);const d=${far};lens.position.set(c.x+d*Math.sin(yaw),d*.42+${up},c.z+d*Math.cos(yaw));lens.lookAt(c.x,${up},c.z);gl.render(scene,lens)}
`,loader:'ts',resolveDir:process.cwd()},bundle:true,format:'iife',write:false,logLevel:'error'})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
await mkdir('.local-only',{recursive:true})
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}});page.on('pageerror',e=>console.error('ERROR',e.message))
 await page.setContent('<!doctype html><body></body>');await page.addScriptTag({content:outputFiles[0].text})
 console.log(name,JSON.stringify(await page.evaluate(()=>window.facts)))
 for(const [shot,yaw,night] of [['front',.12,false],['side',.85,false],['back',2.6,false],['night',-.4,true]]){await page.evaluate(([a,b])=>window.shoot(a,b),[yaw,night]);await page.screenshot({path:`.local-only/studio-${name}-${shot}.png`})}
}finally{await browser.close()}
