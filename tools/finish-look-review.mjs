import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import {createServer} from 'node:http'
// Same camera, seed, clock and quality before and after a finish pass:
//   node tools/finish-look-review.mjs before
//   node tools/finish-look-review.mjs after
// Scenes are rendered from the real modules, without an account or network.
const label=process.argv[2]??'after',only=process.argv[3],hour=process.argv[4]
if(!/^[a-zA-Z0-9_-]+$/.test(label))throw Error('Invalid review label')
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),loader:'ts',contents:`
import * as T from 'three'
import {landscape} from './src/render/land.ts'
import {islandForest} from './src/render/island-forest.ts'
import {islandTrees} from './src/world/island-trees.ts'
import {expeditionScale} from './src/world/scale.ts'
import {daylight} from './src/render/daylight.ts'
import {village} from './src/render/village.ts'
import {breeze} from './src/render/breeze.ts'
import {plazaFir} from './src/render/plaza-fir.ts'
import {highStreet} from './src/render/high-street.ts'
import {interior} from './src/render/room.ts'
import {friend} from './src/render/friends.ts'
import {themePark} from './src/render/theme-park.ts'
import {selectGuestStorage} from './src/render/island-storage.ts'
import {settlement} from './src/world/settlement.ts'
import {settlementView} from './src/render/settlement-view.ts'
import {meadowView} from './src/render/meadow.ts'
import {bedSites} from './src/world/meadow.ts'
import {rise,span} from './src/world/harbor.ts'
import {community} from './src/render/community.ts'
import {waymarks} from './src/render/island-roads.ts'
import {landmarks} from './src/render/landmarks.ts'
import {skyline} from './src/render/skyline.ts'
import {skyGarden} from './src/render/sky.ts'
import {islandPaths} from './src/world/island-paths.ts'
import {ground} from './src/world/journey.ts'
import {homeHeight,groves} from './src/world/home.ts'
import {grovePlanting} from './src/world/tree-footprint.ts'
import {marketLane} from './src/world/high-street.ts'
import {fishingPool} from './src/render/pond.ts'
import {pier} from './src/render/pier.ts'
import {islandVerge3d} from './src/render/island-verge.ts'
import {life} from './src/render/life.ts'
import {harbor} from './src/world/harbor.ts'
let now=Date.parse('2026-12-24T03:00Z')
Date.now=()=>now
selectGuestStorage(0)
const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
gl.setPixelRatio(1);gl.setSize(innerWidth,innerHeight)
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap
document.body.prepend(gl.domElement)
gl.domElement.style.cssText='position:fixed;inset:0'
const portrait=innerWidth<innerHeight
function shot(scene,camera){
 gl.info.reset();gl.render(scene,camera)
 return {calls:gl.info.render.calls,triangles:gl.info.render.triangles,programs:gl.info.programs.length,image:gl.domElement.toDataURL().split(',')[1]}
}
function look(scene,at,offset,id,fov=43){
 const lens=new T.PerspectiveCamera(fov,innerWidth/innerHeight,.1,400)
 lens.position.copy(at).add(offset);lens.lookAt(at)
 // One set of lights a scene, however many views are taken of it.
 const light=scene.userData.light??=daylight(scene,1024)
 const back=scene.background
 light.update(id,at,false,1,now)
 if(scene.userData.backdrop)scene.background=back
 return shot(scene,lens)
}
let home,farm
function mainIsland(){
 if(home)return home
 home=new T.Scene();home.scale.set(span,rise,span);home.background=new T.Color(0xc7e4ea)
 landscape(home,'home',0)(2.4);village(home);breeze(home)(2.4)
 plazaFir(home).frame(new T.PerspectiveCamera(),undefined,1,now)
 return home
}
function world(){
 const scene=new T.Scene(),h=mainIsland()
 scene.background=h.background;scene.add(h);return scene
}
const scenes={
 forest(){
  const scene=new T.Scene(),remote=new T.Group(),terrain=new T.Group()
  scene.background=new T.Color(0xcfe4ee);scene.add(remote);remote.add(terrain)
  terrain.scale.set(expeditionScale,1,expeditionScale)
  landscape(terrain,'ice',0)(2.4)
  islandForest(remote,()=>0).show('ice',0)
  remote.scale.set(span,rise,span)
  // The clump with the most neighbours shows every kind at once.
  const trees=islandTrees('ice',0)
  const score=p=>trees.filter(q=>Math.hypot(p.x-q.x,p.z-q.z)<11).length
  const p=trees.reduce((a,b)=>score(b)>score(a)?b:a)
  return look(scene,new T.Vector3(p.x,p.y+3,p.z),new T.Vector3(3,10,19).multiplyScalar(portrait?1.35:1),'ice')
 },
 grove(kind){
  const [x,z]=groves[grovePlanting.indexOf(kind)]
  return look(world(),new T.Vector3(x*span,homeHeight(x,z)*rise+3.4,z*span),new T.Vector3(8,9,17).multiplyScalar(portrait?1.4:1),'home')
 },
 fir(){
  return look(world(),new T.Vector3(0,8,-13),new T.Vector3(4,3,portrait?22:15),'home')
 },
 west(){
  return look(world(),new T.Vector3(marketLane.left+2,0,marketLane.z),new T.Vector3(-3,13,15).multiplyScalar(portrait?1.3:1),'home')
 },
 farm(kind){
  if(!farm){
   farm={town:settlementView(mainIsland(),[]),south:meadowView(mainIsland())}
   const s=settlement(null)
   s.plots=s.plots.map((_,i)=>({crop:i%4===3?-1:i%3,dug:i%4!==2||i>3,watered:i%4===3?-1:0}))
   farm.town(s,2,'',0,0,120000)
   farm.south({beds:bedSites.map((_,i)=>i%12>9||i>16?null:{crop:i%5===4?-1:i%4,watered:i%5===4?-1:0,dug:true}),rails:[0,1,2,7,8]},120000,2,true)
  }
  const at=kind==='south'?new T.Vector3(-11,.4,42.65):new T.Vector3(-16,.4,13)
  return look(world(),at,(kind==='south'?new T.Vector3(1.5,9.5,11.5):new T.Vector3(1,6.6,8.6)).multiplyScalar(portrait?1.5:1),'home')
 },
 // Every voyage island as it is assembled in play: a wide view, a street view,
 // the first steps off the pier and the lane to the landmark.
 isle(arg){
  const [id,hour='03']=arg.split('@')
  now=Date.parse('2026-12-24T'+hour+':00Z')
  const scene=new T.Scene(),remote=new T.Group(),terrain=new T.Group()
  scene.userData.backdrop=id==='deep'||id==='moon'
  scene.background=new T.Color(id==='deep'?0x116488:id==='moon'?0x100e2d:0x96e3ec)
  if(id==='deep')scene.fog=new T.FogExp2(0x116488,.018)
  let at,off
  if(id==='home'){scene.add(mainIsland());at=new T.Vector3(0,0,10);off=new T.Vector3(0,62,88)}
  else{
   scene.add(remote);remote.add(terrain);terrain.scale.set(expeditionScale,1,expeditionScale)
   landscape(terrain,id,0)(2.4)
   if(id==='sky')skyGarden(terrain,0)(2.4);else landmarks(terrain,id,0)
   skyline(remote,id,0)(2.4);community(remote,id,0)(2.4)
   fishingPool(remote,id,0)?.(2.4);pier(remote,id,0)(2.4)
   islandForest(remote,()=>0).show(id,0);waymarks(remote,id,0);islandVerge3d(remote,id,0).frame(2.4)
   life(remote,id,0)(2.4)
   remote.scale.set(span,rise,span)
   at=new T.Vector3(0,0,0);off=id==='deep'?new T.Vector3(0,26,38):new T.Vector3(0,78,112)
  }
  const wide=look(scene,at,off.multiplyScalar(portrait?1.6:1),id)
  const lots=id==='home'?[{x:0,z:8}]:islandPaths(id,0).lots,trees=id==='home'?[]:islandTrees(id,0)
  const eye=new T.Vector3(5,8,17).multiplyScalar(portrait?1.4:1)
  // The neighbour's house with the least standing between it and the camera.
  const mark=id==='home'?undefined:islandPaths(id,0).stops.find(s=>s.key==='landmark')?.goal
  const hidden=q=>[.35,.6,.85,1.1].reduce((n,k)=>n+trees.filter(t=>Math.hypot(t.x-q.x-eye.x*k,t.z-q.z-eye.z*k)<4.5).length+(mark&&Math.hypot(mark.x-q.x-eye.x*k,mark.z-q.z-eye.z*k)<13?4:0),0)
  const p=lots.reduce((a,b)=>hidden(b)<hidden(a)?b:a)
  const y=id==='home'?0:ground(id,0,p.x,p.z)??0
  const near=look(scene,new T.Vector3(p.x,y+1.5,p.z),eye,id)
  const views={wide,near}
  if(id!=='home'){
   const start=harbor(id,0),lane=islandPaths(id,0).stops.find(s=>s.key==='landmark').goal
   for(const [name,q] of [['shore',{x:start.x,z:start.start-3}],['lane',lane]]){
    const floor=ground(id,0,q.x,q.z)??0
    views[name]=look(scene,new T.Vector3(q.x,floor+1.2,q.z),new T.Vector3(0,8.5,15).multiplyScalar(portrait?1.4:1),id)
   }
  }
  // The old monument of the island, from a walker's side.
  const old={lava:[-4.6,4.5,20],sky:[-1,2.6,26],desert:[-5,-1.4,30],moon:[-5.9,-3.4,24],squirrel:[0,1.2,30]}[id]
  if(old){
   const unit=expeditionScale*span,[u,v,far]=old
   views.old=look(scene,new T.Vector3(u*unit,(ground(id,0,u*unit,v*unit)??0)+3,v*unit),new T.Vector3(.12,.42,.9).multiplyScalar(far*(portrait?1.4:1)),id)
  }
  gl.renderLists.dispose()
  return views
 },
 room(hour){
  now=Date.parse('2026-12-24T'+hour+':00Z')
  document.querySelector('#room-host')?.remove()
  const host=document.createElement('div');host.id='room-host'
  host.innerHTML='<div id="game" style="display:none"><button id="use"></button></div>';document.body.append(host)
  localStorage.setItem('kkuik.room.v1.home.0.0',JSON.stringify({wall:0,floor:0,quilt:0,rug:0,bedside:1,cabinet:1,desk:1,pieces:[{index:0,x:-5.5,z:.5,turn:1},{index:2,x:1.5,z:-4,turn:0},{index:1,x:-1.5,z:-4.5,turn:0}]}))
  const outer=new T.Scene(),actor=friend(outer,false),house=interior(outer,()=>{},()=>0,()=>({...settlement(null),furniture:[0,1,2]}))
  house.enter(actor.root,0,portrait?0:2)
  actor.root.position.set(portrait?-2.6:.3,0,portrait?-.5:.6);actor.root.rotation.y=.2
  for(let i=0;i<40;i++){house.update(0,0,.05);actor.animate(i*.05,0,false)}
  return shot(house.room,house.camera)
 },
 park(){
  now=Date.parse('2026-12-24T03:00Z')
  const none=()=>{},stock=settlement(null);let scene,camera
  document.querySelector('#room-host')?.remove()
  const park=themePark({online:false,seat:()=>0,now:()=>now,wearing:()=>0,avatar:none,inventory:()=>stock,reset:none,begin:none,leave:none,save:none,locked:()=>false,openBait:none,openBoard:none})
  const reader={render(s,c){scene=s;camera=c}},root=document.querySelector('#funfair')
  root.style.display='none'
  park.enter();root.querySelector('.act').click()
  const step=()=>{now+=50;park.frame(reader,.05,[])}
  step();root.querySelector('[data-park-go="18"]').click()
  for(let i=0;i<800&&!document.querySelector('#parkCard[open]');i++)step()
  document.querySelector('#parkCard')?.close?.();step()
  const near=shot(scene,camera)
  const wide=new T.PerspectiveCamera(43,innerWidth/innerHeight,.1,400)
  const at=new T.Vector3(99,0,-5)
  wide.position.copy(at).add(new T.Vector3(0,27,37).multiplyScalar(portrait?1.7:1));wide.lookAt(at)
  return {near,wide:shot(scene,wide)}
 }
}
window.capture=(name,arg)=>scenes[name](arg)
`},bundle:true,write:false,format:'iife'})
const server=createServer((_,res)=>{res.setHeader('Content-Type','text/html');res.end('<body style="margin:0;overflow:hidden"></body>')})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const url='http://127.0.0.1:'+server.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
const out='.local-only/finish-look/'+label
await mkdir(out,{recursive:true})
try{
 const report={}
 await Promise.all([[1280,720],[390,844]].map(async([width,height])=>{
  const page=await browser.newPage({viewport:{width,height},timezoneId:'Asia/Seoul'}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
  await page.goto(url)
  await page.addScriptTag({content:outputFiles[0].text})
  for(const [file,name,arg] of [['forest','forest'],['pine','grove','pine'],['birch','grove','birch'],['willow','grove','willow'],['fir','fir'],['west','west'],['farm-town','farm','town'],['farm-south','farm','south'],...['home','lava','sky','ice','amazon','deep','desert','moon','squirrel'].map(id=>['isle-'+id,'isle',id]),['room-day','room','03'],['room-night','room','13'],['park','park']]){
   if(only&&!only.split(',').includes(name))continue
   const result=await page.evaluate(([name,arg])=>window.capture(name,arg),[name,name==='isle'&&hour?arg+'@'+hour:arg])
   for(const [suffix,{image,...stats}] of result.image?[['',result]]:Object.entries(result).map(([k,v])=>['-'+k,v])){
    await writeFile(out+'/'+file+suffix+'-'+width+'.png',Buffer.from(image,'base64'))
    report[file+suffix+'-'+width]=stats
   }
  }
  if(errors.length)throw Error(errors.join('\n'))
  await page.close()
 }))
 await writeFile(out+'/metrics'+(only?'-'+only.replaceAll(',','-'):'')+'.json',JSON.stringify(report,null,1))
 for(const [name,stats] of Object.entries(report))console.log(name,JSON.stringify(stats))
}finally{await browser.close();server.close()}
