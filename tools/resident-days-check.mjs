import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
// Looks in on the people of 꾸익섬 at given seconds of the shared clock, in the real game.
// `node tools/resident-days-check.mjs 1280x720 out/ name:seconds:x:z[:angle:distance[:frames:step]] …`, after `npm run build`.
const [size='1280x720',out='.local-only/',...shots]=process.argv.slice(2),[width,height]=size.split('x').map(Number)
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const clock='live?sharedSeconds:undefined,here',end='islandHud();milesPurse('
if(!src.includes(clock)||!src.includes(end))throw Error('main.ts no longer reads as expected')
const hook=`window.review={now:0,aside:${process.env.ASIDE??1},place(x,z){const a=players[active].root,y=walkingGround('home',0,x,z);if(y===null)throw Error('invalid fixture');a.position.set(x,y,z);target.copy(a.position);reset()},ready:()=>!!home.getObjectByName('bath-garden')&&!!home.getObjectByName('town-sauna'),info:()=>({calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}),
 peek(x,y,z,a,d){const lens=camera.clone();lens.position.set(x+Math.sin(a)*d,y+d*.42+1,z+Math.cos(a)*d);lens.lookAt(x,y+.8,z);lens.near=.2;lens.updateProjectionMatrix();lens.updateMatrixWorld();const ratio=renderer.getPixelRatio();renderer.setPixelRatio(1.3);renderer.setRenderTarget(null);renderer.setScissorTest(false);renderer.render(scene,lens);const shot=renderer.domElement.toDataURL('image/jpeg',.9);renderer.setPixelRatio(ratio);return shot},height:(x,z)=>walkingGround('home',0,x,z)??0,action:()=>document.querySelector('#use')?.textContent};`
const code=src.replace(clock,'window.review?.now||(live?sharedSeconds:undefined),here').replace(end,()=>hook+end)
// A guest on this machine would get the old village; the people live by the new one.
const newVillage={name:'new-village',setup(b){b.onLoad({filter:/online\/island-storage\.ts$/},async({path})=>{
 const text=await readFile(path,'utf8'),next=text.replace('selectHillHamlet(live?4:pilotMode)','selectHillHamlet(4)').replace('live||pilotMode!==0','true')
 if(next===text)throw Error('island-storage.ts no longer reads as expected')
 return {contents:next,loader:'ts'}
})}}
const {outputFiles}=await build({plugins:[newVillage],stdin:{contents:code,resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){
  const choose=req.headers['x-island-role']==='choose'
  res.setHeader('Content-Type',choose?'application/json':'text/plain');res.end(choose?JSON.stringify({group:'owners'}):outputFiles[0].text)
 }else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}),errors=[]
try{
 const page=await browser.newPage({viewport:{width,height}});page.setDefaultTimeout(90000);await page.addInitScript(h=>{const real=Date.now,at=real(),day=864e5,noon=Math.floor((at+324e5)/day)*day-324e5+h*36e5;Date.now=()=>noon+real()-at},Number(process.env.HOUR??11));page.on('pageerror',e=>errors.push(e.message))
 const base='http://127.0.0.1:'+server.address().port
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.goto(base);await page.fill('#pass','qa-only');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible');await page.waitForFunction(()=>window.review?.ready())
 for(const shot of shots){
  const [name,seconds,x,z,angle,distance,frames='1',step='.5']=shot.split(':'),pose=[x,z].map(Number)
  await page.evaluate(([s,x,z])=>{window.review.now=s;for(const [a,b] of [[4.5,0],[0,4.5],[-4.5,0],[0,-4.5],[0,0]].map(v=>v.map(n=>n*window.review.aside))){try{window.review.place(x+a,z+b);break}catch{}}},[Number(seconds)-.4,...pose])
  await page.waitForTimeout(1600)
  for(let k=0;k<Number(frames);k++){
   // A few in-between moments, so that everybody eases into the pose as in the game.
   for(let i=1;i<=6;i++){await page.evaluate(s=>{window.review.now=s},Number(seconds)+(k-1+i/6)*Number(step));await page.waitForTimeout(60)}
   const file=out+name+(Number(frames)>1?'-'+String(k).padStart(2,'0'):'')
   if(angle){
    const data=await page.evaluate(([x,z,a,d])=>window.review.peek(x,window.review.height(x,z),z,a,d),[...pose,Number(angle),Number(distance)])
    const {writeFile}=await import('node:fs/promises');await writeFile(file+'.jpg',Buffer.from(data.split(',')[1],'base64'))
   }else await page.screenshot({path:file+'.jpg',type:'jpeg',quality:88})
  }
  console.log(name,await page.evaluate(()=>[window.review.action(),JSON.stringify(window.review.info())].join(' ')))
 }
}finally{console.log(errors);await browser.close();server.close()}
