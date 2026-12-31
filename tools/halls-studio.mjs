// Every plant, ornament and insect stand of the two own halls on one sheet, without the game:
//   node tools/halls-studio.mjs [stage 0-3] [region index, "goods" or "bugs"]
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
const [stage='3',only='']=process.argv.slice(2)
const {outputFiles}=await build({stdin:{contents:`
import * as T from 'three'
import {plantModel} from './src/render/halls/models.ts'
const only='${only}',kinds=only==='goods'?Array.from({length:16},(_,i)=>512+i):only==='bugs'?Array.from({length:24},(_,i)=>1024+i):Array.from({length:45},(_,i)=>i).filter(i=>only===''||Math.floor(i/5)===Number(only))
const wide=only===''?9:only==='goods'?6:only==='bugs'?8:5,gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});gl.setSize(1500,only===''?1000:only==='goods'||only==='bugs'?900:520);gl.shadowMap.enabled=true;document.body.style.margin=0;document.body.append(gl.domElement)
const scene=new T.Scene();scene.background=new T.Color(0xcfe8dc);const sun=new T.DirectionalLight(0xfff2da,2.2);sun.position.set(-4,9,7);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9});sun.shadow.mapSize.set(2048,2048);scene.add(sun,new T.HemisphereLight(0xf4fff4,0xa8c79a,1.6))
const floor=new T.Mesh(new T.PlaneGeometry(40,40).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x9ccf74}));floor.receiveShadow=true;scene.add(floor)
const rows=Math.ceil(kinds.length/wide),counts={}
for(const [i,k] of kinds.entries()){const m=plantModel(k,${stage}).clone();m.position.set((i%wide-(wide-1)/2)*1.7,0,(Math.floor(i/wide)-(rows-1)/2)*2.2);scene.add(m);counts[k]=Math.round((m.geometry.index?.count??m.geometry.attributes.position.count)/3)}
const lens=new T.PerspectiveCamera(20,gl.domElement.width/gl.domElement.height,.1,100),far=only===''?26:only==='goods'||only==='bugs'?17:9.5;lens.position.set(0,far*.62,far);lens.lookAt(0,.5,0);gl.render(scene,lens);window.facts=counts
`,loader:'ts',resolveDir:process.cwd()},bundle:true,format:'iife',write:false,logLevel:'error'})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
await mkdir('.local-only',{recursive:true})
try{
 const page=await browser.newPage({viewport:{width:1500,height:only===''?1000:only==='goods'||only==='bugs'?900:520}});page.on('pageerror',e=>console.error('ERROR',e.message))
 await page.setContent('<!doctype html><body></body>');await page.addScriptTag({content:outputFiles[0].text})
 console.log(JSON.stringify(await page.evaluate(()=>window.facts)))
 await page.screenshot({path:`.local-only/halls-${stage}-${only||'all'}.png`})
}finally{await browser.close()}
