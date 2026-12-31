// The big landmark of each travel island on its own ground, in the light of the game:
//   node tools/landmark-studio.mjs [label] [ids, comma separated] [hour UTC] [views]
// Views: play (a walker's camera), front, side, back, near; dock, dockside, dockin, docknear,
// dockend for the pier; arch, archway, archnear for the ice bridge. Pictures go to .local-only/landmarks/<label>.
import {prefix} from './finish-look-prefix.mjs'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import {createServer} from 'node:http'
const all='amazon,ice,lava,sky,deep,desert,squirrel,moon'
const [label='now',only=all,hour='03',views='play,front,side,back']=process.argv.slice(2)
if(!/^[a-zA-Z0-9_-]+$/.test(label))throw Error('Invalid label')
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),loader:'ts',contents:prefix+`
import {skylineSite} from './src/world/sky/skyline.ts'
import {harbor} from './src/world/harbor/harbor.ts'
import {landing} from './src/world/travel/journey.ts'
import {iceBridge,bridgeTop} from './src/world/expedition/ice-bridge.ts'
let stage
// x, z, camera offset: spots away from the landmark.
const places={bridge:[0,0,9,9,20],gate:[-19,0,-9,4.5,5],plank:[6,0,7,5,8],island:[0,0,0,78,112],lavaway:[8.8,5.7,5,5,9,.5],tree:[0,-9,0,16,60,20],skyway:[25,-20,-8,14,34,2],wilds:[-20,20,0,7,16,1],crater:[0,-18,9,21,30,17],stream:[25,28,8,8,14],popping:[22,18,3,2.6,6,.4]}
window.stand=(id,hour)=>{
 now=Date.parse('2026-12-24T'+hour+':00Z')
 const scene=new T.Scene(),remote=new T.Group(),terrain=new T.Group()
 scene.userData.backdrop=id==='deep'||id==='moon'
 scene.background=new T.Color(id==='deep'?0x116488:id==='moon'?0x100e2d:0x96e3ec)
 if(id==='deep')scene.fog=new T.FogExp2(0x116488,.018)
 scene.add(remote);remote.add(terrain);terrain.scale.set(expeditionScale,1,expeditionScale)
 const clock=+(new URLSearchParams(location.search).get('t')??2.4);const moving=[landscape(terrain,id,0)];moving[0](clock)
 if(id==='sky')skyGarden(terrain,0)(2.4);else landmarks(terrain,id,0)
 const t0=performance.now(),frame=skyline(remote,id,0),built=performance.now()-t0
 moving.push(frame);frame(2.4)
 fishingPool(remote,id,0)?.(2.4);pier(remote,id,0)(2.4);community(remote,id,0)(2.4)
 waymarks(remote,id,0);islandVerge3d(remote,id,0).frame(2.4);islandForest(remote,()=>0).show(id,0)
 remote.scale.set(span,rise,span)
 const site=skylineSite(id,0),base=remote.getObjectByName(site.name)
 const walker=friend(scene,false).root;walker.position.set(site.goal.x+1.2,ground(id,0,site.goal.x+1.2,site.goal.z+.6)??site.y,site.goal.z+.6)
 const berth=landing(id,0)[1],mate=friend(scene,false).root;mate.position.set(berth.x,berth.y,berth.z);mate.rotation.y=Math.PI
 let triangles=0,meshes=0;base.traverse(m=>{if(m.isMesh){meshes++;triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3}})
 stage={scene,site,id,moving};return {id,meshes,triangles,built:Math.round(built)}
}
window.view=(name,t)=>{
 if(t!==undefined)for(const f of stage.moving)f(t)
 const {scene,site,id}=stage,k=portrait?1.5:1
 if(places[name]){const [x,z,ox,oy,oz,up=1.2]=places[name];return look(scene,new T.Vector3(x,(ground(id,0,x,z)??0)+up,z),new T.Vector3(ox,oy,oz),id)}
 // The pier: as you land, from the water, from the shore, close by; and the arch of 얼음섬.
 const port=harbor(id,0),far={dock:[0,1,port.end-3,3,5,8.5],dockside:[0,0,(port.start+port.end)/2,-14,4.5,6],dockin:[0,.6,port.start+3,-3.5,4.2,-8],docknear:[-1,.7,port.end-2,-3.6,2.2,4.4],dockend:[0,0,port.end-1,5.5,.9,8]}[name]
 if(far)return look(scene,new T.Vector3(port.x+far[0],port.y+far[1],far[2]),new T.Vector3(...far.slice(3)),id)
 if(name.startsWith('arch')){const b=iceBridge(0),x=name==='archway'?b.west+1:name==='archbank'?b.west+3:name==='archeast'?b.east-3:(b.west+b.east)/2;return look(scene,new T.Vector3(x,bridgeTop(b,x)+(name==='archnear'?.6:0),b.z),new T.Vector3(...{arch:[5,5,20],archbank:[-3,3,13],archeast:[4,5,13],archway:[-7,4,2.5],archnear:[3,2.4,6]}[name]),id)}
 const [ax,ay,az,ox,oy,oz]={play:[0,3.6,1,5,13,19],front:[0,5.6,0,0,5,25],side:[0,5.6,0,24,6,6],back:[0,5.6,0,-11,8,-23],near:[0,3,3,3.4,3.6,10],top:[0,7.5,0,-6,6,13]}[name]
 return look(scene,new T.Vector3(site.x+ax,site.y+ay,site.z+az),new T.Vector3(ox,oy,oz).multiplyScalar(k),id)
}
`},bundle:true,write:false,format:'iife',logLevel:'error'})
const server=createServer((_,res)=>{res.setHeader('Content-Type','text/html');res.end('<body style="margin:0;overflow:hidden"></body>')})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
const out='.local-only/landmarks/'+label
await mkdir(out,{recursive:true})
try{
 for(const id of only.split(',')){
  const page=await browser.newPage({viewport:{width:960,height:720},timezoneId:'Asia/Seoul'})
  if(process.env.LOG)page.on('console',m=>console.log(m.text()));page.on('pageerror',e=>console.error('ERROR',e.message))
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile/i.test(m.text()))console.error(m.text())})
  await page.goto('http://127.0.0.1:'+server.address().port)
  await page.addScriptTag({content:outputFiles[0].text})
  console.log(JSON.stringify(await page.evaluate(([id,hour])=>window.stand(id,hour),[id,hour])))
  for(const name of views.split(',')){
   const {image,...stats}=await page.evaluate(name=>window.view(name),name)
   await writeFile(`${out}/${id}-${name}${hour==='03'?'':'-'+hour}.png`,Buffer.from(image,'base64'))
   console.log(' ',name,JSON.stringify(stats))
   // MOVIE=36 also saves that many frames, a twelfth of a second apart.
   for(let i=0;i<+(process.env.MOVIE??0);i++){
    const shot=await page.evaluate(([name,t])=>window.view(name,t),[name,+(process.env.T??2.4)+i/12])
    await writeFile(`${out}/${id}-${name}-${String(i).padStart(3,'0')}.png`,Buffer.from(shot.image,'base64'))
   }
  }
  await page.close()
 }
}finally{await browser.close();server.close()}
