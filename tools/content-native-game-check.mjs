import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {clubDock} from '../src/world/watercraft-site.ts'
import {groupRunTiming} from '../src/world/residents/club/group-run.ts'
import {clubStay} from '../src/world/residents/club/days.ts'
const out='.local-only/content-native-check'
await mkdir(out,{recursive:true})
const source=await readFile('src/main.ts','utf8')
const loop='renderer.setAnimationLoop(()=>{frame();memories?.afterFrame();content?.afterFrame()})'
assert.ok(source.includes(loop))
const hook=`let proofView=null;window.reviewContent={
 insectOutside(){const q=townDoorCheck('insectarium');this.place(q.x,q.z);newTown.use(()=>{})},
 insectState(){return {visible:gearShop.view().scene.children.filter(g=>g.visible&&g.name.startsWith('museum-bug-')).map(g=>({id:Number(g.name.slice(11)),species:g.userData.species})),donated:studio.state().insects?.donated,counts:studio.state().insects?.counts}},
 insectView(){const g=gearShop.view().scene.getObjectByName('museum-bug-2');proofView=new T.PerspectiveCamera(40,innerWidth/innerHeight,.1,100);proofView.position.set(g.position.x+2,g.position.y+1.3,g.position.z+4.7);proofView.lookAt(g.position.x,g.position.y+.1,g.position.z)},
 yardSpot(){const a=homeSitesCheck[0],b=yardFootprintCheck(1.85,.9,Math.PI/4),surface={floor:(x,z)=>walkingGround('home',0,x,z),blocked:(x,z)=>!capePermissionCheck(0,'personal',x,z)||scenery(x,z)||homePathCheck(x,z,.2)||!drySoilCheck('home',0,x,z,.18)};for(let r=7;r<=26;r+=1.5)for(let i=0;i<24;i++){const k=i*Math.PI/12,x=a.x+Math.sin(k)*r,z=a.z+Math.cos(k)*r,q=yardSiteCheck(surface,{x,z},b.w,b.d,'fixture');if(!q)continue;for(let j=0;j<8;j++){const h=j*Math.PI/4,u=x+3*Math.sin(h),v=z+3*Math.cos(h);if(walkingGround('home',0,u,v)===null||scenery(u,v))continue;this.place(x,z);return {x,z,away:{x:u,z:v}}}}throw Error('No dry owner yard placement fixture')},
 yardView(){const layer=home.getObjectByName('local-content-actual-scene'),prop=layer.children[2].children[0];if(!prop)throw Error('No actual yard prop');const b=new T.Box3().setFromObject(prop),mid=b.getCenter(new T.Vector3());proofView=new T.PerspectiveCamera(39,innerWidth/innerHeight,.1,90);proofView.position.copy(mid).add(new T.Vector3(3.4,2.6,4.8));proofView.lookAt(mid);return {mid:mid.toArray(),minY:b.min.y,size:b.getSize(new T.Vector3()).toArray()}},
 yardStock(){return JSON.parse(localStorage.getItem('kkuik.local-content.single-world.v1')??'null')},
 retreatDoor(){proofView=null;const q=retreatSitesCheck('lava',0).arena;tour.resume({zone:'lava',seed:0,x:q.x,z:q.z+2.55,yaw:Math.PI,route:2});hold('sword')},
 forgeDoor(){const q=forgeSiteCheck('lava',0).goal;tour.resume({zone:'lava',seed:0,x:q.x,z:q.z,yaw:Math.PI,route:2})},
 moreState(){return {miles:studio.state().miles,wood:studio.state().wood,loot:studio.book.loot(active),rank:studio.relicRank('lava')}},
 safeBike(){const p=players[active].root.position;for(let r=2;r<18;r+=2)for(let i=0;i<16;i++){const a=i*Math.PI/8,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;if(walkingGround('home',0,x,z)!==null&&clearance('home',0,x,z,'bike',scenery)){this.place(x,z);return {x,z}}}throw Error('No clear native bicycle site')},
 garageDoor(){this.place(garageSpotCheck.x,garageSpotCheck.z)},
 harborBoatDoor(){rides.dismount();const q=boatShopCheck.door;this.place(q.x,q.z);newTown.use(()=>{})},
 transport(){const p=players[active].root;return {miles:studio.state().miles,kind:rides.current(),variant:rides.variant(),bikeModel:!!p.getObjectByName('land-road-bike')?.visible,shop:gearShop.shop(),position:p.position.toArray(),boat:boats.inside(),ledger:JSON.parse(localStorage.getItem('kkuik.pilot.hill-hamlet.4.kkuik.homestead.v1')??'null')?.localTransport}},
 photoFrameState(){const r=room.room.getObjectByName('local-photo-frame'),p=r?.getObjectByName('local-photo-print');return {visible:!!r?.visible&&!!p?.visible&&!!p?.material?.map,position:r?.position.toArray(),yaw:r?.rotation.y,cleat:!!r?.getObjectByName('photo-wall-cleat')}},
 photoFramePose(){const r=room.room.getObjectByName('local-photo-frame');proofView=new T.PerspectiveCamera(45,innerWidth/innerHeight,.1,80);proofView.position.set(r.position.x+4.3,r.position.y+1.8,r.position.z-.5);proofView.lookAt(r.position.x,r.position.y+1.47,r.position.z)},
 wardrobePose(){proofView=null;const p=players[active].root;p.position.set(4.5,0,-2.2);p.rotation.y=Math.PI;room.update(0,0,.01)},
 wardrobe(){return {wearing:tailor.wearing(active),miles:studio.state().miles}},
 homeDoor(){const q=homeSitesCheck[0].door;this.place(q.x,q.z);return q},
 homeTank(){return {state:angler.personalTank?.tank(),fish:angler.personalTank?.book(),models:room.room.getObjectByName('personal-home-aquarium')?.children.filter(c=>c.name==='personal-tank-fish').map(c=>c.userData.species)??[]}},
 homeTankPose(){const p=players[active].root;p.position.set(0,0,1);p.rotation.y=Math.PI;room.update(0,0,.01);const r=room.room.getObjectByName('personal-home-aquarium');proofView=new T.PerspectiveCamera(36,innerWidth/innerHeight,.1,80);proofView.position.set(r.position.x+1.0,1.95,r.position.z+4.2);proofView.lookAt(r.position.x,1.65,r.position.z)},
 lavaCounter(){hold('');const q=lavaCounterCheck('lava',0);tour.resume({zone:'lava',seed:0,x:q.x,z:q.z,yaw:0,route:2});return q},
 lavaShore(){const p=players[active].root;for(let z=-70;z<=70;z+=1.5)for(let x=-70;x<=70;x+=1.5){const target=lavaTargetCheck('lava',0,x,z,0);if(!target||scenery(x,z))continue;const y=walkingGround('lava',0,x,z);if(y===null)continue;p.position.set(x,y,z);p.rotation.y=target.yaw;reset();hold('rod');return {x,z,y,target}}throw Error('No safe lava shore')},
 lavaState(){const s=studio.state();return {zone:tour.trip.where(),rack:s.rodRack,miles:s.miles,worms:s.worms,packet:angler.packet(),busy:angler.casting()}},
 place(x,z){const p=players[active].root,y=walkingGround('home',0,x,z);if(y===null)throw Error('invalid floor');p.position.set(x,y,z);target.copy(p.position);hold('');reset()},
 purse(){const s=studio.state();return {miles:s.miles,wood:s.wood,ores:s.mine?.ores??[]}},
 focus(){zoom=1.85;resize();const layer=home.getObjectByName('local-content-actual-scene'),root=layer?.children.at(-1);if(!root||layer.children.length<5)throw Error('no preview');const b=new T.Box3().setFromObject(root),mid=b.getCenter(new T.Vector3()),size=b.getSize(new T.Vector3());for(const d of [size.z/2+2,size.x/2+3,5,7])for(const angle of [0,Math.PI/2,Math.PI,Math.PI*1.5]){const x=mid.x+Math.sin(angle)*d,z=mid.z+Math.cos(angle)*d;if(walkingGround('home',0,x,z)!==null&&!scenery(x,z)){this.place(x,z);return [x,z,mid.x,mid.z]}}throw Error('no safe nearby fixture')},
 showSite(){const layer=home.getObjectByName('local-content-actual-scene'),root=layer.children[0].children.at(-1);if(!root)throw Error('No built facility');const b=new T.Box3().setFromObject(root),mid=b.getCenter(new T.Vector3()),size=b.getSize(new T.Vector3());proofView=new T.PerspectiveCamera(38,innerWidth/innerHeight,.1,180);proofView.position.copy(mid).add(new T.Vector3(.67,.58,1).normalize().multiplyScalar(Math.max(size.x,size.y,size.z)*2.35));proofView.lookAt(mid);return {size:size.toArray(),site:mid.toArray()}},
 clearProof(){proofView=null},
 gardenOutside(){proofView=null;tour.resume({zone:'home',seed:0,x:-16,z:-23.35,yaw:Math.PI});newTown.use(()=>{})},
 gardenPlantPose(){const p=players[active].root,view=gearShop.view();for(const x of [4.8,-4.8,5.6,-5.6,10.5,-10.5,12.2,-12.2])for(const z of [12.6,4.4,2,-3.4,-10.5,13.4])for(const yaw of [0,Math.PI/2,Math.PI,Math.PI*1.5]){const q=gardenCandidateCheck(x,z,yaw);if(!view.clear(x,z)||!gardenCanPlaceCheck(q.x,q.z,content.gardenInteriorStock()))continue;p.position.set(x,0,z);p.rotation.y=yaw;gearShop.update(0,0,.01);return q}throw Error('No free valid planting pose')},
 gardenStock(){return content.gardenInteriorStock()},
 gardenMesh(){const root=gearShop.view().scene.getObjectByName('native-botanical-plantings');return root?.children.map(p=>({name:p.name,owner:p.userData.owner,position:p.position.toArray()}))??[]},

 aquariumOutside(){this.place(24,112.15);newTown.use(()=>{})},
 showAquarium(){const root=scene.getObjectByName('town-aquarium');if(!root||!scene.getObjectByName('aquarium-showcase-live'))throw Error('No actual aquarium facade');const b=new T.Box3().setFromObject(root),mid=b.getCenter(new T.Vector3());proofView=new T.PerspectiveCamera(44,innerWidth/innerHeight,.1,220);proofView.position.copy(mid).add(new T.Vector3(9,6,22));proofView.lookAt(mid);return b.getSize(new T.Vector3()).toArray()},
 aquariumReady(){return !!scene.getObjectByName('aquarium-showcase-live')?.visible&&!!scene.getObjectByName('harbor-masonry')},
 stock(){return angler.tank.stock().map(f=>f.name)},
 insideAt(x,z){const p=players[active].root;p.position.set(x,0,z);p.rotation.y=Math.PI;proofView=null;gearShop.update(0,0,0.01)},
 inner(){const v=gearShop.view();return {fov:v.camera.fov,style:!!v.scene.getObjectByName('aquarium-owner-style-4')}},

 resumePlant(){const site=sourceSitesAt('amazon',0)[0];if(!site)throw Error('No botanical native source');tour.resume({zone:'amazon',seed:0,x:site.x,z:site.z,yaw:0,route:2})},
 nearPlant(){const layer=scene.getObjectByName('local-expedition-botanical-sources'),plant=layer?.children.find(p=>p.visible);if(!plant)return false;const mid=new T.Box3().setFromObject(plant).getCenter(new T.Vector3());for(const angle of [0,Math.PI/2,Math.PI,Math.PI*1.5]){const x=mid.x+1.65*Math.sin(angle),z=mid.z+1.65*Math.cos(angle),y=walkingGround(tour.trip.where(),tour.trip.seed(),x,z);if(y===null||scenery(x,z))continue;const p=players[active].root;p.position.set(x,y,z);target.copy(p.position);p.rotation.y=Math.atan2(mid.x-x,mid.z-z);reset();return plant.name}return false},
 showPlant(){const layer=scene.getObjectByName('local-expedition-botanical-sources'),plant=layer?.children.find(p=>p.visible);if(!plant)throw Error('No visible wild plant');const box=new T.Box3().setFromObject(plant);box.expandByObject(players[active].root);const mid=box.getCenter(new T.Vector3());proofView=new T.PerspectiveCamera(39,innerWidth/innerHeight,.1,120);proofView.position.copy(mid).add(new T.Vector3(4,2.8,5));proofView.lookAt(mid)},
 crew(){return residents.runningCrew()},
 flag(){return !!players[active].root.getObjectByName('dkrc-player-blue-flag')?.visible},
 nearRunner(){const t=window.reviewRunSeconds??clock.elapsedTime,a=clubAtCheck('beomjin',t);for(const d of [2.5,-2.5,3.2,-3.2]){const x=a.x+d*Math.cos(a.yaw),z=a.z-d*Math.sin(a.yaw);if(walkingGround('home',0,x,z)!==null){this.place(x,z);return}}throw Error('no runner fixture')},
 layer(){const l=home.getObjectByName('local-content-actual-scene');return l?.children.map(c=>({name:c.name,count:c.children.length}))??[]}};${loop.replace('content?.afterFrame()', 'content?.afterFrame();if(proofView){if(room.inside())renderer.render(room.room,proofView);else if(gearShop.inside())renderer.render(gearShop.view().scene,proofView);else drawWorld(proofView)}')}`
const contents="import {townDoor as townDoorCheck} from './world/new-town.ts';\nimport {localSiteAt as yardSiteCheck,rotatedFootprint as yardFootprintCheck,capePermission as capePermissionCheck} from './app/local-content-state.ts';\nimport {homePath as homePathCheck,drySoil as drySoilCheck} from './world/placement.ts';\nimport {retreatSites as retreatSitesCheck} from './world/retreat-sites.ts';\nimport {forgeSite as forgeSiteCheck} from './world/forge-site.ts';\nimport {garageSpot as garageSpotCheck} from './world/village-garage.ts';\nimport {harborBoatShop as boatShopCheck} from './world/harbor-town/boat-shop.ts';\nimport {mainHomes as homeSitesCheck} from './world/main-homes.ts';\nimport {counter as lavaCounterCheck} from './world/port-shops.ts';\nimport {lavaTarget as lavaTargetCheck} from './world/fishing/lava-fishing.ts';\nimport {clubAt as clubAtCheck} from './world/residents/club/days.ts';\nimport {botanicalSites as sourceSitesAt} from './app/local-botany-sources.ts';\nimport {gardenCandidate as gardenCandidateCheck,gardenInteriorCanPlace as gardenCanPlaceCheck} from './world/construction/garden-interior.ts';\n"+source.replace('live?sharedSeconds:undefined,here,','window.reviewRunSeconds??(live?sharedSeconds:undefined),here,').replace('seconds:live?sharedSeconds:t,visibleRunners','seconds:window.reviewRunSeconds??(live?sharedSeconds:t),visibleRunners').replace(loop,hook)
console.log('Preparing real game bundle');const bundle=await build({stdin:{contents,resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
console.log('Bundle ready');let html=await readFile('web/index.html','utf8')
const face=await readFile('web/Jua-Regular.woff2'),theme=await readFile('web/paper.css','utf8')
html=html.replace('<link rel="stylesheet" href="paper.css">',()=>'<style>'+theme+'</style>').replace('Jua-Regular.woff2',()=> 'data:font/woff2;base64,'+face.toString('base64'))
for(const file of ['winter-bay.svg','sign.svg','arrival-art.svg','arrival.css','campus.css','campus.html']){
 const content=await readFile('web/'+file,'utf8');html=html.replace('<!--'+file+'-->',()=>file.endsWith('.css')?'<style>'+content+'</style>':content)
}
const clock=await build({entryPoints:['src/app/arrival-clock.ts'],write:false,bundle:true,minify:true,format:'iife'})
const loader=await readFile('web/island-loader.js','utf8')
html=html.replace('/*arrival-clock*/',()=>clock.outputFiles[0].text).replace('/*island-loader.js*/',()=>loader)
const server=createServer((req,res)=>{
 if(req.url.startsWith('/api/game')){const choose=req.headers['x-island-role']==='choose';res.setHeader('Content-Type',choose?'application/json':'text/plain');res.end(choose?JSON.stringify({group:'owners'}):bundle.outputFiles[0].text)}
 else if(req.url.startsWith('/?')||req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html)}else{res.statusCode=404;res.end()}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port
console.log('Local synthetic server ready');let browser
try{
 browser=await chromium.launch({...(process.platform==='win32'?{channel:'chrome'}:{executablePath:process.env.ISLAND_CHROMIUM??'/usr/bin/chromium'}),headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-background-networking'],timeout:30000})
 console.log('Chrome ready');const page=await browser.newPage({viewport:{width:800,height:540},deviceScaleFactor:1}),errors=[]
 await page.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
 page.on('pageerror',e=>{errors.push(e.message);console.error('native page error:',e.message)});page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
 const initial=Date.UTC(2026,11,29,1,30)
 await page.clock.setFixedTime(initial)
 await page.goto(url+'/?hillHamlet=4&localContent=1')
 await page.evaluate(()=>localStorage.setItem('kkuik.pilot.hill-hamlet.4.kkuik.homestead.v1',JSON.stringify({miles:700,wood:100,worms:5,mine:{ores:[100,0,100,0,0,0],picks:[0],pick:0,lamp:false,veins:[],swings:0}})))
 await page.evaluate(ownTank=>{const prefix='kkuik.pilot.hill-hamlet.4.kkuik.fishing.v1.';const donated=Object.fromEntries(['귤빛돔','버들붕어','청해망치상어'].map(name=>[name,{count:0,total:1,best:45,donated:true}]));if(ownTank)donated['귤빛돔']={count:2,total:3,best:45,donated:true};localStorage.setItem(prefix+'yun',JSON.stringify(donated));localStorage.setItem(prefix+'park',JSON.stringify({'달점농어':{count:0,total:1,best:28,donated:true}}))},process.argv.includes('--personal-tank'))
 if(process.argv.some(x=>x==='--photo-wardrobe'||x==='--wardrobe-only'))await page.evaluate(()=>localStorage.setItem('kkuik.pilot.hill-hamlet.4.kkuik.wardrobe.v1.0',JSON.stringify({owned:[0,1,2],wearing:1})))
 if(process.argv.includes('--content-more'))await page.evaluate(()=>{
 const key='kkuik.pilot.hill-hamlet.4.kkuik.homestead.v1',s=JSON.parse(localStorage.getItem(key)),total=Array(24).fill(0),counts=Array(24).fill(0);for(const id of [0,2,3,7])total[id]=1;counts[2]=1
 s.insects={total,counts,ready:Array(24).fill(0),donated:[0,3,7]};s.forage={flower:0,mushroom:0,timber:Array(8).fill(30),picked:{}};s.relics={owned:['lava'],sword:'lava',spear:null};s.localMonsterLoot=[{counts:{'ember-shard':20},claims:[]},{counts:{},claims:[]}];localStorage.setItem(key,JSON.stringify(s));localStorage.setItem('kkuik.pilot.hill-hamlet.4.kkuik.retreats.v1.0',JSON.stringify({lava:{built:false,style:0,planted:0,watered:0,stock:0,wins:5}}))
 })
 await page.fill('#pass','synthetic-content-review');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 console.log('Synthetic login submitted');await page.waitForSelector('#game:visible',{timeout:60000}).catch(async e=>{console.error('Login screen status',await page.locator('#login').innerText().catch(()=>'(unavailable)'));throw e});console.log('Native game visible');await page.waitForSelector('#localContentButton:visible',{timeout:30000})
 if(process.argv.includes('--content-more')){
  await page.evaluate(()=>window.reviewContent.insectOutside());await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('곤충원 들어가기'),undefined,{timeout:30000});await page.click('#use')
  await page.waitForFunction(()=>document.getElementById('game').dataset.shop==='insectarium',undefined,{timeout:30000});await page.waitForFunction(()=>window.reviewContent.insectState().visible.length===3,undefined,{timeout:30000})
  assert.deepEqual((await page.evaluate(()=>window.reviewContent.insectState().visible.map(v=>v.id))).sort((a,b)=>a-b),[0,3,7])
  await page.evaluate(()=>window.reviewContent.insideAt(-10.6,14.2));await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('퐁이'),undefined,{timeout:30000});await page.click('#use')
  const hall=page.locator('#fishBook');await hall.locator('[data-donate-bug="2"]').click();await page.waitForFunction(()=>window.reviewContent.insectState().donated.includes(2),undefined,{timeout:20000})
  await hall.getByRole('button',{name:'가방 닫기',exact:true}).click();await page.waitForFunction(()=>window.reviewContent.insectState().visible.length===4,undefined,{timeout:30000})
  const insect=await page.evaluate(()=>window.reviewContent.insectState());assert.deepEqual(insect.visible.map(v=>v.id).sort((a,b)=>a-b),[0,2,3,7]);assert.equal(insect.counts[2],0)
  await page.evaluate(()=>window.reviewContent.insectView());await page.waitForTimeout(600);await page.screenshot({path:out+'/native-insectarium-donated.png',timeout:60000});await page.evaluate(()=>window.reviewContent.clearProof());await page.click('#shopExit')
  await page.waitForFunction(()=>!document.getElementById('game').dataset.shop,undefined,{timeout:30000});console.log('PASS donated-only insectarium and actual native new donation')
  const spot=await page.evaluate(()=>window.reviewContent.yardSpot());const workshop=page.locator('#localContentDialog'),openWorkshop=()=>page.locator('#localContentButton').click()
  await openWorkshop();await workshop.getByRole('button',{name:'현재 위치 지정',exact:true}).click();await workshop.getByRole('button',{name:'45도 회전',exact:true}).click();await workshop.getByRole('button',{name:'닫기',exact:true}).click()
  await page.evaluate(q=>window.reviewContent.place(q.x,q.z),spot.away);await openWorkshop();await workshop.getByLabel('구매할 정원 소품').selectOption('bench');const before=await page.evaluate(()=>window.reviewContent.purse());await workshop.getByRole('button',{name:'소품 구매',exact:true}).click()
  const token=(await page.evaluate(()=>window.reviewContent.yardStock())).decorBag[0];assert.equal(token.kind,'bench');assert.equal((await page.evaluate(()=>window.reviewContent.purse())).miles,before.miles-25)
  await workshop.getByRole('button',{name:'지정 위치 소품',exact:true}).click();let placed=await page.evaluate(()=>window.reviewContent.yardStock());assert.equal(placed.decorBag.length,0);assert.equal(placed.decor[0].token,token.id);assert.equal(placed.decor[0].site.x,spot.x);assert.equal(placed.decor[0].site.z,spot.z);assert.equal(placed.decor[0].yaw,Math.PI/4)
  await workshop.getByRole('button',{name:'닫기',exact:true}).click();const bounds=await page.evaluate(()=>window.reviewContent.yardView());assert.ok(Math.abs(bounds.minY-placed.decor[0].site.y)<.01);await page.waitForTimeout(600);await page.screenshot({path:out+'/native-yard-bench-placement.png',timeout:60000});await page.evaluate(()=>window.reviewContent.clearProof())
  await openWorkshop();await workshop.getByLabel('내 배치 소품').selectOption(placed.decor[0].site.id);await workshop.getByRole('button',{name:'소품 회수',exact:true}).click();placed=await page.evaluate(()=>window.reviewContent.yardStock());assert.equal(placed.decor.length,0);assert.deepEqual(placed.decorBag,[token]);assert.equal((await page.evaluate(()=>window.reviewContent.purse())).miles,before.miles-25);await workshop.getByRole('button',{name:'닫기',exact:true}).click();console.log('PASS actual paid owner-yard arbitrary rotated placement and exact reuse')
  await page.evaluate(()=>window.reviewContent.retreatDoor());await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('흑요석 갱도 입장'),undefined,{timeout:30000});await page.click('#use');const retreat=page.locator('#retreat');await retreat.locator('[data-level="중"]').click();const card=retreat.locator('.route-card');await card.waitFor({timeout:30000})
  const go=async id=>{await card.locator('[data-route-go="'+id+'"]').click({timeout:30000});await card.locator('[data-route-go]:enabled').first().waitFor({timeout:30000})};await go('fork');await go('sun');await card.locator('[data-route-response="step"]').click();assert.match(await card.locator('small').textContent(),/단서 1\/2/);await page.screenshot({path:out+'/native-lava-dungeon-route.png',timeout:60000});console.log('PASS actual native dungeon entered and walked to first clue, solved; no victory claim');await card.locator('[data-route-exit]').click()
  await page.evaluate(()=>window.reviewContent.forgeDoor());await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('희귀 무기 제작소'),undefined,{timeout:30000});await page.click('#use');const forge=retreat.locator('.forge');await forge.waitFor({timeout:30000});const rankBefore=await page.evaluate(()=>window.reviewContent.moreState());assert.equal(rankBefore.rank,1);await forge.locator('.upgrade').click();await page.waitForFunction(()=>window.reviewContent.moreState().rank===2,undefined,{timeout:30000});const rankAfter=await page.evaluate(()=>window.reviewContent.moreState());assert.equal(rankBefore.miles-rankAfter.miles,50);assert.equal(rankBefore.wood-rankAfter.wood,1);assert.equal(rankBefore.loot.counts['ember-shard']-rankAfter.loot.counts['ember-shard'],1);console.log('PASS actual native forge timed rank1→2 from synthetic preowned relic/wins/materials, exact costs');await page.screenshot({path:out+'/native-lava-relic-rank2.png',timeout:60000});await forge.locator('.cancel').click()
  assert.deepEqual(errors,[]);await page.close()
 }else if(process.argv.some(x=>x==='--photo-wardrobe'||x==='--wardrobe-only')){
  if(!process.argv.includes('--wardrobe-only')){
  await page.evaluate(()=>window.reviewContent.place(0,2.5))
  await page.getByRole('button',{name:'카메라 설치',exact:true}).click();await page.getByRole('button',{name:'3초 촬영',exact:true}).click()
  await page.getByText('사진을 앨범에 저장했어요!').waitFor({timeout:20000});await page.getByRole('button',{name:'사진관',exact:true}).click()
  const album=page.locator('.photoPilotDialog');await album.locator('.photoPilotGrid button').first().click();await album.getByRole('button',{name:'집 액자 선택',exact:true}).click()
  await album.getByRole('button',{name:'닫기',exact:true}).click()
  await page.evaluate(()=>window.reviewContent.homeDoor());await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('집 들어가기'),undefined,{timeout:30000});await page.click('#use')
  await page.waitForFunction(()=>window.reviewContent.photoFrameState().visible,undefined,{timeout:30000});const frame=await page.evaluate(()=>window.reviewContent.photoFrameState());assert.ok(frame.cleat&&Math.abs(frame.position[0]+6.32)<.02&&frame.position[1]===1.05&&Math.abs(frame.yaw-Math.PI/2)<.001)
  await page.evaluate(()=>window.reviewContent.photoFramePose());await page.waitForTimeout(600);await page.screenshot({path:out+'/native-home-wall-photo.png',timeout:90000})
  console.log('PASS actual timed game capture selected from album, mounted image loaded on true home side wall')
  }else{
   await page.evaluate(()=>window.reviewContent.homeDoor());await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('집 들어가기'),undefined,{timeout:30000});await page.click('#use')
   await page.waitForFunction(()=>document.getElementById('game').classList.contains('indoors'),undefined,{timeout:30000})
   const css=await page.evaluate(()=>{const hud=document.querySelector('.photoPilotHud'),out=hud.querySelector('output');out.textContent='사진을 앨범에 저장했어요!';return {hud:getComputedStyle(hud).pointerEvents,toast:getComputedStyle(out).display}});assert.deepEqual(css,{hud:'none',toast:'none'})
  }
  await page.evaluate(()=>window.reviewContent.wardrobePose());await page.getByRole('button',{name:'내 옷장',exact:true}).waitFor({timeout:30000});await page.getByRole('button',{name:'내 옷장',exact:true}).click()
  const closet=page.locator('#tailorMenu');await closet.waitFor({timeout:30000});await closet.locator('[data-look="2"]').click();await closet.locator('.glass canvas').waitFor({timeout:30000})
  await page.screenshot({path:out+'/native-own-wardrobe-full-outfit.png',timeout:90000})
  const before=await page.evaluate(()=>window.reviewContent.wardrobe());assert.equal(before.wearing,1);await closet.locator('#tailorWear').click()
  const after=await page.evaluate(()=>window.reviewContent.wardrobe());assert.equal(after.wearing,2);assert.equal(after.miles,before.miles)
  const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.pilot.hill-hamlet.4.kkuik.wardrobe.v1.0')));assert.equal(stored.wearing,2)
  await closet.getByRole('button',{name:'닫기',exact:true}).click();console.log('PASS actual existing own wardrobe preview and change persisted, no additional charge')
  assert.deepEqual(errors,[]);await page.close()
 }else if(process.argv.includes('--transport')){
  await page.evaluate(()=>window.reviewContent.garageDoor());await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('탈것 구매점 들어가기'),undefined,{timeout:30000});await page.click('#use')
  await page.waitForFunction(()=>document.getElementById('game').dataset.shop==='garage',undefined,{timeout:30000})
  await page.evaluate(()=>window.reviewContent.insideAt(-6.6,3.0));await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('고글'),undefined,{timeout:30000});await page.click('#use')
  await page.locator('#garage [data-art]').click();const showcase=page.locator('#nativeArtShowcase');await showcase.waitFor({timeout:30000});await showcase.getByLabel('전시 모델').selectOption('road-bike')
  await page.screenshot({path:out+'/native-road-bike-shop.png',timeout:90000})
  await showcase.locator('[data-use]').click();await page.waitForFunction(()=>window.reviewContent.transport().ledger?.owners['0']?.owned.includes('road-bike'),undefined,{timeout:30000})
  console.log('Road-bike purchase state',await page.evaluate(()=>window.reviewContent.transport()));assert.equal((await page.evaluate(()=>window.reviewContent.transport())).shop,undefined)
  if(!(await page.evaluate(()=>window.reviewContent.transport().kind))){await page.evaluate(()=>window.reviewContent.safeBike());await page.keyboard.press('KeyV')}
  await page.waitForFunction(()=>window.reviewContent.transport().bikeModel,undefined,{timeout:30000})
  const a=await page.evaluate(()=>window.reviewContent.transport());assert.equal(a.miles,450);assert.equal(a.kind,'bike');assert.equal(a.variant,'road-bike');assert.deepEqual(a.ledger.owners['0'].owned,['road-bike'])
  await page.keyboard.down('ArrowUp');await page.waitForTimeout(1800);await page.keyboard.up('ArrowUp');const b=await page.evaluate(()=>window.reviewContent.transport());assert.ok(Math.hypot(a.position[0]-b.position[0],a.position[2]-b.position[2])>.15)
  await page.screenshot({path:out+'/native-road-bike-ride.png',timeout:90000});console.log('PASS real selected road bike purchased, mounted and directional movement')
  await page.evaluate(()=>window.reviewContent.harborBoatDoor());await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('선박 구매점 들어가기'),undefined,{timeout:30000});await page.click('#use')
  await page.waitForFunction(()=>document.getElementById('game').dataset.shop==='boats',undefined,{timeout:30000});await page.evaluate(()=>window.reviewContent.insideAt(-5.7,3.0))
  await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('물결'),undefined,{timeout:30000});await page.click('#use')
  const ship=page.locator('#watercraftShop');await ship.locator('[data-art]').click();await showcase.waitFor({timeout:30000});await showcase.getByLabel('전시 모델').selectOption('kayak');await showcase.locator('[data-use]').click()
  await page.waitForFunction(()=>window.reviewContent.transport().ledger?.owners['0'].owned.includes('kayak'),undefined,{timeout:30000})
  assert.equal((await page.evaluate(()=>window.reviewContent.transport())).miles,370)
  await ship.locator('[data-launch]').click();await page.waitForFunction(()=>window.reviewContent.transport().boat,undefined,{timeout:30000})
  await page.waitForFunction(()=>document.querySelector('#watercraftHud b')?.textContent.includes('카약'),undefined,{timeout:30000})
  await page.keyboard.down('ArrowUp');await page.waitForTimeout(1100);await page.keyboard.up('ArrowUp');await page.screenshot({path:out+'/native-personal-kayak-ride.png',timeout:90000});await page.locator('#watercraftHud button').click()
  await page.waitForFunction(()=>!window.reviewContent.transport().boat,undefined,{timeout:30000});console.log('PASS native kayak bought and launched, return to harbor')
  assert.deepEqual(errors,[]);await page.close()
 }else if(process.argv.includes('--personal-tank')){
  await page.evaluate(()=>window.reviewContent.homeDoor());await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('집 들어가기'),undefined,{timeout:30000});await page.click('#use')
  await page.locator('[data-home-tank]:visible').waitFor({timeout:30000});await page.locator('[data-home-tank]').click()
  const panel=page.locator('#homeAquarium');await panel.waitFor({timeout:30000})
  const name='귤빛돔';await panel.getByLabel('수조에 넣을 물고기').selectOption(name);await panel.getByRole('button',{name:'1마리 넣기',exact:true}).click()
  let state=await page.evaluate(()=>window.reviewContent.homeTank());assert.deepEqual(state.state,[name]);assert.equal(state.fish[name].count,1);assert.equal(state.fish[name].donated,true)
  const local=await page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.pilot.hill-hamlet.4.kkuik.pilot.personal-tank.v1.0')));assert.deepEqual(local.homeTank,[name]);assert.equal(local.fish[name].count,1)
  const legacy=await page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.pilot.hill-hamlet.4.kkuik.fishing.v1.yun')));assert.equal(legacy[name].count,2)
  await panel.getByRole('button',{name:'닫기',exact:true}).click();await page.evaluate(()=>window.reviewContent.homeTankPose())
  await page.waitForFunction(name=>window.reviewContent.homeTank().models.includes(name),name,{timeout:30000});await page.waitForTimeout(1000)
  await page.screenshot({path:out+'/native-personal-home-tank.png',timeout:90000})
  await page.locator('[data-home-tank]').click();await panel.getByRole('button',{name:'1마리 회수',exact:true}).click()
  state=await page.evaluate(()=>window.reviewContent.homeTank());assert.deepEqual(state.state,[]);assert.equal(state.fish[name].count,2);assert.equal(state.fish[name].donated,true)
  await panel.getByRole('button',{name:'닫기',exact:true}).click();await page.waitForFunction(()=>window.reviewContent.homeTank().models.length===0,undefined,{timeout:30000})
  await page.evaluate(()=>window.reviewContent.clearProof());console.log('PASS native own house aquarium exact fish transfer/retrieve and real animated aquarium models, old journal preserved');assert.deepEqual(errors,[]);await page.close()
 }else if(process.argv.includes('--lava')){
  await page.evaluate(()=>window.reviewContent.lavaCounter())
  await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('불씨 대장간'),undefined,{timeout:30000})
  await page.click('#use')
  const buy=page.locator('#studio [data-job="lava-rod"]');await buy.waitFor({timeout:30000})
  await buy.scrollIntoViewIfNeeded();await page.screenshot({path:out+'/native-lava-blacksmith.png',timeout:90000})
  const start=await page.evaluate(()=>window.reviewContent.lavaState())
  await buy.click();const paid=await page.evaluate(()=>window.reviewContent.lavaState())
  assert.equal(start.miles-paid.miles,650);assert.equal(paid.rack.equipped,'lava');assert.deepEqual(paid.rack.owned,['lava'])
  await page.evaluate(()=>document.getElementById('studio').close())
  const shore=await page.evaluate(()=>window.reviewContent.lavaShore());console.log('Actual molten shore',shore)
  await page.waitForFunction(()=>document.querySelector('#fish')?.textContent.includes('용암 낚싯대 던지기'),undefined,{timeout:30000})
  await page.keyboard.press('KeyF');await page.waitForFunction(()=>window.reviewContent.lavaState().busy,undefined,{timeout:15000})
  const cast=await page.evaluate(()=>window.reviewContent.lavaState());assert.equal(cast.worms,paid.worms-1)
  console.log('PASS native blacksmith actual purchase, equip, safe molten cast and bait once',cast)
  await page.screenshot({path:out+'/native-lava-casting.png',timeout:90000})
  assert.deepEqual(errors,[]);await page.close()
 }else if(process.argv.includes('--aquarium')){
  await page.evaluate(()=>window.reviewContent.aquariumOutside())
  await page.waitForFunction(()=>window.reviewContent.aquariumReady(),undefined,{timeout:30000})
  console.log('Actual facade bounds',await page.evaluate(()=>window.reviewContent.showAquarium()))
  await page.waitForTimeout(1500);await page.screenshot({path:out+'/native-aquarium-exterior.png'})
  await page.evaluate(()=>window.reviewContent.clearProof())
  await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('아쿠아리움 들어가기'),undefined,{timeout:30000})
  await page.click('#use');await page.waitForFunction(()=>document.getElementById('game').dataset.shop==='aquarium',undefined,{timeout:30000})
  assert.deepEqual((await page.evaluate(()=>window.reviewContent.stock())).sort(),['귤빛돔','버들붕어','청해망치상어'].sort())
  await page.evaluate(()=>window.reviewContent.insideAt(0,0));await page.waitForFunction(()=>window.reviewContent.inner().fov>58,undefined,{timeout:30000})
  await page.waitForTimeout(1000);await page.screenshot({path:out+'/native-aquarium-tunnel.png'})
  await page.evaluate(()=>window.reviewContent.insideAt(-7.8,16.65));await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('기증하기'),undefined,{timeout:30000});await page.click('#use')
  const desk=page.locator('#fishBook .aquaDesk').filter({hasText:'입구 수족관 소품점'})
  await desk.waitFor({timeout:12000})
  const start=await page.evaluate(()=>window.reviewContent.purse());await desk.locator('div').first().locator('button').first().click()
  const after=await page.evaluate(()=>window.reviewContent.purse());assert.equal(start.miles-after.miles,360)
  await desk.locator('select').first().selectOption('2');await desk.getByRole('button',{name:'장식 배치',exact:true}).first().click()
  await page.screenshot({path:out+'/native-aquarium-decor-shop.png'})
  await page.evaluate(()=>document.getElementById('fishBook').close());await page.evaluate(()=>window.reviewContent.insideAt(0,0))
  await page.waitForFunction(()=>window.reviewContent.inner().style,undefined,{timeout:30000});await page.click('#shopExit');await page.waitForFunction(()=>!document.getElementById('game').dataset.shop,undefined,{timeout:30000});console.log('PASS native exterior, own-donated tunnel and local paid furnishing placement, exit restored')
  assert.deepEqual(errors,[]);await page.close()
 }else if(process.argv.includes('--botany')||process.argv.includes('--garden')){
  await page.evaluate(()=>window.reviewContent.resumePlant())
  await page.waitForFunction(()=>window.reviewContent.nearPlant(),undefined,{timeout:30000})
  await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('발견'),undefined,{timeout:30000})
  await page.evaluate(()=>window.reviewContent.showPlant())
  if(!process.argv.includes('--garden'))await page.screenshot({path:out+'/native-amazon-wild-plant.png'})
  await page.click('#use')
  await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('씨앗 채집'),undefined,{timeout:30000})
  await page.click('#use')
  const state=await page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.local-content.single-world.v1')))
  assert.equal(state.garden.inventory.length,1);assert.equal(state.garden.inventory[0].owner,'a');assert.ok(state.garden.discovered.a.includes(state.garden.inventory[0].species))
  if(!process.argv.includes('--garden'))await page.screenshot({path:out+'/native-amazon-seed-collected.png'})
  console.log('PASS native resumed Amazon plant discovered and collected through existing Space interaction',state.garden.inventory[0].species)
  if(process.argv.includes('--garden')){
   const exact=state.garden.inventory[0];await page.evaluate(()=>window.reviewContent.gardenOutside())
   await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('식물원 들어가기'),undefined,{timeout:30000});await page.click('#use')
   await page.waitForFunction(()=>document.getElementById('game').dataset.shop==='garden',undefined,{timeout:30000})
   await page.evaluate(()=>window.reviewContent.insideAt(-10.6,14.2))
   await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('식물 이야기'),undefined,{timeout:30000});await page.click('#use')
   const plot=page.getByRole('dialog',{name:'식물원 가드닝'})
   await plot.waitFor({timeout:12000});await plot.getByRole('button',{name:'빗방울 고사리 · 씨앗',exact:true}).click()
   const requested=await page.evaluate(()=>window.reviewContent.gardenPlantPose())
   await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('심기'),undefined,{timeout:30000});await page.click('#use')
   await page.waitForFunction(()=>window.reviewContent.gardenMesh().length===1,undefined,{timeout:30000})
   const planted=await page.evaluate(()=>window.reviewContent.gardenStock()[0]);assert.equal(planted.id,exact.id);assert.equal(planted.x,requested.x);assert.equal(planted.z,requested.z)
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.local-content.single-world.v1')).garden.inventory.length),0)
   await page.clock.setFixedTime(initial+86400000+5000);await page.waitForFunction(()=>['mature','flower'].includes(window.reviewContent.gardenStock()[0]?.stage),undefined,{timeout:20000})
   console.log('PASS native garden exact placement and grown stage',await page.evaluate(()=>window.reviewContent.gardenStock()[0]));await page.waitForTimeout(500);const capture=await page.screenshot({path:out+'/native-garden-grown-plant.png',timeout:90000}).then(()=>true,()=>false);console.log('Garden capture',capture)
   await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('내 식물 돌보기'),undefined,{timeout:30000});await page.click('#use')
   await page.getByRole('dialog',{name:'내 식물 돌보기'}).getByRole('button',{name:'회수하기',exact:true}).click()
   await page.waitForFunction(()=>window.reviewContent.gardenMesh().length===0,undefined,{timeout:30000})
   const returned=await page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.local-content.single-world.v1')).garden.inventory[0]);assert.deepEqual(returned,exact)
   console.log('PASS same collected seed planted in actual existing native greenhouse at exact valid point, grew after synthetic day, owner withdrew exact token')
  }
  assert.deepEqual(errors,[]);await page.close()
 }else{
 const open=()=>page.locator('#localContentButton').click(),dialog=page.locator('#localContentDialog'),click=name=>dialog.getByRole('button',{name,exact:true}).click()
 if(!process.argv.includes('--historical-funding-fixture')){
  await open()
  assert.equal(await dialog.getByText('생활공방',{exact:true}).count(),1)
  assert.equal(await dialog.getByText('공동 건설',{exact:true}).count(),0)
  assert.equal(await dialog.getByRole('button',{name:'사업 제안',exact:true}).count(),0)
  assert.equal(await dialog.getByText('식목원',{exact:true}).count(),1)
  assert.equal(await dialog.getByText('직접 배치',{exact:true}).count(),1)
  assert.equal(await dialog.getByText('섬별 도구 미리보기',{exact:true}).count(),1)
  await page.screenshot({path:out+'/native-living-workshop.png'})
  console.log('PASS funding paused; living workshop, botany, placement, equipment remain')
  await click('닫기');assert.deepEqual(errors,[]);await page.close()
 }else{
 await open();await click('후보지 미리보기')
 let msg=await dialog.locator('output').textContent()
 if(!msg.includes('후보지'))throw Error(msg);await page.screenshot({path:out+'/native-construction-dialog.png'})
 await click('닫기');await page.evaluate(()=>window.reviewContent.focus());await page.waitForTimeout(1300)
 await page.screenshot({path:out+'/native-cafe-preview.png'});console.log('Captured native cafe preview');if(process.argv.includes('--smoke')){assert.deepEqual(errors,[]);await page.close();process.exitCode=0}else{
 await open();await click('사업 제안');await click('닫기')
 await page.keyboard.press('KeyQ');await open();assert.match(await dialog.locator('p').nth(1).textContent(),/주민 2/);await click('찬성')
 const start=await page.evaluate(()=>window.reviewContent.purse())
 for(const [k,n] of [['wood',18],['iron',5],['stone',9],['miles',100]]){
  await dialog.locator('section').first().locator('select').nth(1).selectOption(k);await dialog.locator('input[type=number]').fill(String(n));await click('재료 기부')
 }
 let state=await page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.local-content.single-world.v1')))
 assert.equal(state.board.project.phase,'building')
 const end=await page.evaluate(()=>window.reviewContent.purse());assert.equal(end.miles,start.miles-100);assert.equal(end.wood,start.wood-18);assert.equal(end.ores[0],start.ores[0]-9);assert.equal(end.ores[2],start.ores[2]-5)
 await page.screenshot({path:out+'/native-community-funding.png'})
 await page.clock.setFixedTime(initial+3600000+1000)
 await click('완공 확인');state=await page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.local-content.single-world.v1')))
 assert.equal(state.board.project.phase,'complete');await click('닫기');const built=await page.evaluate(()=>window.reviewContent.showSite());assert.ok(built.size[0]<8&&built.size[2]<8);const parcel=state.parcels.find(p=>p.site.id===state.board.project.site);assert.ok(Math.abs(built.site[0]-parcel.site.x)<.001&&Math.abs(built.site[2]-parcel.site.z)<.001);console.log('Actual built site',built);await page.waitForTimeout(1800);await page.screenshot({path:out+'/native-cafe-complete.png'});console.log('PASS native site, actual offline purse donations, votes and time-based completion')
 if(process.argv.includes('--construction-only')){assert.deepEqual(errors,[]);await page.close()}else{
 // Photo native entry, actual rendered game capture. Synthetic clock/placement only.
 await page.evaluate(()=>{window.reviewContent.clearProof();window.reviewContent.place(0,2.5)})
 await page.getByRole('button',{name:'카메라 설치',exact:true}).click()
 await page.getByRole('button',{name:'3초 촬영',exact:true}).click({timeout:8000})
 await page.getByText('사진을 앨범에 저장했어요!').waitFor({timeout:20000})
 await page.getByRole('button',{name:'사진관',exact:true}).click()
 await page.screenshot({path:out+'/native-photo-album.png'});await page.locator('.photoPilotDialog').getByRole('button',{name:'닫기'}).click()
 console.log('PASS native rendered photo countdown and album')
 console.log('Album captured');const timing=groupRunTiming(clubStay*3)
 await page.evaluate(t=>{window.reviewRunSeconds=t;window.reviewContent.nearRunner()},timing.run+13)
 await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('DKRC 러닝 합류하기'),undefined,{timeout:30000})
 assert.equal((await page.evaluate(()=>window.reviewContent.crew())).length,3)
 await page.screenshot({path:out+'/native-dkrc-visible.png'});await page.click('#use');await page.waitForFunction(()=>window.reviewContent.flag(),undefined,{timeout:10000})
 await page.screenshot({path:out+'/native-dkrc-joined.png'});console.log('PASS actual visible 3-person DKRC joined')
 assert.deepEqual(errors,[])
 await page.close()}}}}
}finally{await browser?.close();server.close()}
