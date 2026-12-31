import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
// Contact sheets of the harbour cats' moves, one row per move.
// `node tools/guide-cat-sheet.mjs [own|common|name,name] [frames]`, output in .local-only/guide-cat/
const which=process.argv[2]??'own',frames=Number(process.argv[3]??8),dir='.local-only/guide-cat/'
const code=`import * as T from 'three'
import {loafCat} from './render/people/guide-cat/loaf-cat.ts'
import {common} from './world/harbor/guide-cat/moves.ts'
import {own} from './world/harbor/guide-cat/island-moves.ts'
import {choose} from './world/harbor/guide-cat/routine.ts'
const ids=Object.keys(own),names=Object.keys(common),which=${JSON.stringify(which)},frames=${frames}
const rows=which==='own'?ids.map(id=>[id,'own']):(which==='common'?names:which.split(',')).map((n,i)=>names.includes(n)?[ids[i%9],n]:[n,'own'])
const W=230,H=210,r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(W*frames,H*rows.length);r.shadowMap.enabled=true;document.body.append(r.domElement);r.setScissorTest(true)
rows.forEach(([id,name],row)=>{
 const scene=new T.Scene();scene.background=new T.Color(0xbfe3ea);scene.add(new T.HemisphereLight(0xffffff,0xb79c78,2.2));const sun=new T.DirectionalLight(0xfff2d8,2.4);sun.position.set(2,5,3);sun.castShadow=true;scene.add(sun)
 const floor=new T.Mesh(new T.BoxGeometry(6,.1,6),new T.MeshStandardMaterial({color:0xd0a878}));floor.position.y=-.05;floor.receiveShadow=true;scene.add(floor)
 const cam=new T.PerspectiveCamera(30,W/H,.1,50);cam.position.set(1.9,1.7,3.9);cam.lookAt(0,.6,0)
 const cat=loafCat(id);scene.add(cat.root)
 let t=0,begun
 for(;t<900;t+=1/30){cat.animate(t,0,false);if(cat.doing()===name){begun=t;break}}
 const length=(name==='own'?own[id]:common[name]).length
 for(let f=0;f<frames;f++){
  const until=begun+length*(f+.5)/frames
  for(;t<until;t+=1/30)cat.animate(t,0,false)
  r.setViewport(f*W,(rows.length-1-row)*H,W,H);r.setScissor(f*W,(rows.length-1-row)*H,W,H);r.render(scene,cam)
 }
});window.done=true`
const {outputFiles}=await build({stdin:{contents:code,resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
await mkdir(dir,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage();page.on('pageerror',e=>console.error(e.message))
 await page.setContent('<body></body>');await page.addScriptTag({content:outputFiles[0].text,type:'module'})
 await page.waitForFunction(()=>window.done,undefined,{timeout:100000})
 const url=await page.evaluate(()=>document.querySelector('canvas').toDataURL('image/png'))
 const file=dir+which.replaceAll(',','-')+'.png';await writeFile(file,Buffer.from(url.split(',')[1],'base64'));console.log(file)
}finally{await browser.close()}
