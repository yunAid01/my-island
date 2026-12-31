// The two own halls with a laid out garden, without the game, and their draw cost:
//   node tools/halls-room-studio.mjs [garden|bugs]
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {sampleHome} from './halls-sample.mjs'
const hall=process.argv[2]??'garden',s=sampleHome()
const {outputFiles}=await build({stdin:{contents:`
import * as T from 'three'
import {hallScene} from './src/render/halls/room.ts'
import {decodeBeds} from './src/world/halls/layout.ts'
const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});gl.setSize(1280,720);gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.outputColorSpace=T.SRGBColorSpace;document.body.style.margin=0;document.body.append(gl.domElement)
const room=hallScene('${hall}'),beds=decodeBeds(${JSON.stringify(s.halls[hall])}),now=Date.now()
const done=room.complete({prompt(){},action(){},clear(){},holding(){}},()=>beds,()=>room.show(beds,now,-1),()=>'',()=>'');done.light(now);done.tick(3.1)
const lens=new T.PerspectiveCamera(38,16/9,.1,80)
window.look=(x,y,z,ax,ay,az)=>{lens.position.set(x,y,z);lens.lookAt(ax,ay,az);gl.info.reset();gl.render(room.scene,lens);return {draws:gl.info.render.calls,triangles:gl.info.render.triangles,things:beds.length}}
`,loader:'ts',resolveDir:process.cwd()},bundle:true,format:'iife',write:false,logLevel:'error'})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
await mkdir('.local-only',{recursive:true})
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}});page.on('pageerror',e=>console.error('ERROR',e.message))
 await page.setContent('<!doctype html><body></body>');await page.addScriptTag({content:outputFiles[0].text})
 for(const [name,view] of [['wide',[0,13.5,17,0,0,-.5]],['near',[-2,4.2,7.5,2.5,.6,-1]],['back',[3,4,1.5,-2.5,.5,-6]]]){console.log(name,JSON.stringify(await page.evaluate(v=>window.look(...v),view)));await page.screenshot({path:`.local-only/room-${hall}-${name}.png`})}
}finally{await browser.close()}
