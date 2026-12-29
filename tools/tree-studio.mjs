// Pictures of the island's trees in one row, without the game around them:
//   node tools/tree-studio.mjs [name] [entry module exporting row(T)] [distance] [height]
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
const [name='trees',file='tools/tree-studio/all.ts',far='26',up='5',shots='front,back']=process.argv.slice(2)
const {outputFiles}=await build({stdin:{contents:`
import * as T from 'three'
import {row} from './${file}'
const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});gl.setSize(1600,800);gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;document.body.style.margin=0;document.body.append(gl.domElement)
const scene=new T.Scene();scene.background=new T.Color(0xcfe5ec)
const sun=new T.DirectionalLight(0xffe8c8,3);sun.position.set(-9,17,13);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-26,right:26,top:20,bottom:-20})
scene.add(sun,new T.HemisphereLight(0xfff9ee,0x8fae7a,1.7))
const floor=new T.Mesh(new T.CircleGeometry(60,40).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x8fb765}));floor.receiveShadow=true;scene.add(floor)
const t0=performance.now(),items=row(),facts=[]
items.forEach(({name,object,x,z=0})=>{object.position.x=x;object.position.z=z;object.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});scene.add(object);object.updateMatrixWorld(true)
 let t=0;object.traverse(o=>{if(o.isMesh)t+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3});const b=new T.Box3().setFromObject(object),s=b.getSize(new T.Vector3())
 facts.push(name+' tri '+Math.round(t)+' size '+s.toArray().map(v=>v.toFixed(2)).join('x')+' min '+b.min.y.toFixed(2))})
facts.push('built in '+(performance.now()-t0).toFixed(0)+'ms');window.facts=facts
const lens=new T.PerspectiveCamera(34,2,.1,300)
window.shoot=yaw=>{const d=${far};lens.position.set(d*Math.sin(yaw),d*.2+${up},d*Math.cos(yaw));lens.lookAt(0,${up}*.72,0);gl.render(scene,lens)}
`,loader:'ts',resolveDir:process.cwd()},bundle:true,format:'iife',write:false,logLevel:'error'})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
await mkdir('.local-only',{recursive:true})
try{
 const page=await browser.newPage({viewport:{width:1600,height:800}});page.on('pageerror',e=>console.error('ERROR',e.message))
 await page.setContent('<!doctype html><body></body>');await page.addScriptTag({content:outputFiles[0].text})
 console.log((await page.evaluate(()=>window.facts)).join('\n'))
 for(const shot of shots.split(',')){await page.evaluate(yaw=>window.shoot(yaw),{front:.1,back:2.8,side:1.2}[shot]);await page.screenshot({path:`.local-only/${name}-${shot}.png`})}
}finally{await browser.close()}
