// The cave as a player sees it, with the camera of the shops:
//   node tools/mine-studio.mjs [label] [pc|phone|both] [spots]
// Spots: door, left, right, back, cart, wide. LAMP=1 wears the lamp helmet. Pictures go to .local-only/mine/<label>.
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import {createServer} from 'node:http'
const [label='now',size='both',spots='door,left,right,back,cart,wide']=process.argv.slice(2)
if(!/^[a-zA-Z0-9_-]+$/.test(label))throw Error('Invalid label')
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),loader:'ts',contents:`
import * as T from 'three'
import {mineRoom} from './src/render/forge/mine-room.ts'
import {friend} from './src/render/people/friends.ts'
import {interior} from './src/world/shops/shop-interiors.ts'
import {lampHelmet} from './src/render/forge/mine-gear.ts'
const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});gl.setPixelRatio(1);gl.setSize(innerWidth,innerHeight)
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;document.body.append(gl.domElement)
const t0=performance.now(),mine=mineRoom(),built=Math.round(performance.now()-t0),hero=friend(mine.scene,false),room=interior('mine')
const places={door:[0,5.2],left:[-6.6,-2.2],right:[6.6,-1.9],back:[-.2,-3.9],cart:[1.4,2.2],wide:[0,1]}
window.info=()=>({built})
window.view=(name,lamp,t)=>{
 const [x,z]=places[name],p=hero.root.position;p.set(x,0,z);hero.root.rotation.y=name==='door'?Math.PI:.5
 hero.animate(t,0,false,0,'')
 if(lamp){hero.root.getObjectByName('portrait-head').add(lampHelmet())}
 mine.lampAt(p,hero.root.rotation.y,lamp)
 mine.tick(t,p)
 // The same framing as walk-in-shops.ts.
 const aspect=innerWidth/innerHeight,half=Math.tan(T.MathUtils.degToRad(19)),far=Math.max(11.2,3/(half*aspect))*(name==='wide'?1.75:1),reach=half*aspect*far
 const side=Math.max(0,room.x+.25-reach),tx=T.MathUtils.clamp(x,-side,side),tz=T.MathUtils.clamp(z-1.6,-room.z+2.4,room.z-2.65)
 const lens=new T.PerspectiveCamera(38,aspect,.1,80);lens.position.set(tx,1.15+far*.56,tz+far*.83);lens.lookAt(tx,1.15,tz)
 gl.info.reset();gl.render(mine.scene,lens);const times=[]
 for(let i=0;i<4;i++){const a=performance.now();gl.render(mine.scene,lens);gl.getContext().finish();times.push(performance.now()-a)}
 return {calls:gl.info.render.calls,triangles:gl.info.render.triangles,ms:Math.round(Math.min(...times)),image:gl.domElement.toDataURL().split(',')[1]}
}`},bundle:true,write:false,format:'iife',logLevel:'error'})
const server=createServer((_,res)=>{res.setHeader('Content-Type','text/html');res.end('<body style="margin:0;overflow:hidden"></body>')})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
const out='.local-only/mine/'+label
await mkdir(out,{recursive:true})
try{
 for(const [name,viewport] of [['pc',{width:1280,height:720}],['phone',{width:390,height:780}]].filter(([n])=>size==='both'||size===n)){
  const page=await browser.newPage({viewport})
  page.on('pageerror',e=>console.error('ERROR',e.message));page.on('console',m=>{if(['error','warning'].includes(m.type()))console.error(m.text().slice(0,600))})
  await page.goto('http://127.0.0.1:'+server.address().port);await page.addScriptTag({content:outputFiles[0].text})
  console.log(name,await page.evaluate(()=>window.info()))
  for(const spot of spots.split(',')){
   const {image,...stats}=await page.evaluate(([s,l,t])=>window.view(s,l,t),[spot,process.env.LAMP==='1',+(process.env.T??2.4)])
   await writeFile(`${out}/${name}-${spot}${process.env.LAMP==='1'?'-lamp':''}.png`,Buffer.from(image,'base64'));console.log(' ',spot,JSON.stringify(stats))
  }
  await page.close()
 }
}finally{await browser.close();server.close()}
