import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'
const out=process.env.CHECK_DIR??'.local-only/hill-hamlet'
await mkdir(out,{recursive:true})
// Actual model, map painter and ground samples, isolated from game admission,
// profile saves and all network connections. The stage is not the full island.
const js=await build({bundle:true,write:false,format:'iife',platform:'browser',stdin:{resolveDir:process.cwd(),loader:'ts',contents:`
import * as T from 'three'
import {selectGuestStorage,storageKey} from './src/render/online/island-storage.ts'
import {clubHouses} from './src/render/residents/club/houses.ts'
import {newcomers} from './src/render/residents/club/newcomers.ts'
import {openHill} from './src/render/highland/index.ts'
import {paper} from './src/render/isle-map/background.ts'
import {projection} from './src/render/isle-map/shared.ts'
import {clubAt} from './src/world/residents/club/days.ts'
import {hillHamletHomes,hillHamletMode} from './src/world/residents/club/hill-hamlet.ts'
import {homeHeight} from './src/world/homes/home.ts'
import {span,rise} from './src/world/harbor/harbor.ts'
selectGuestStorage(-1)
const scene=new T.Scene(),home=new T.Group();home.scale.set(span,rise,span);scene.add(home)
scene.background=new T.Color(0xadd7de)
const camera=new T.PerspectiveCamera(42,1280/800,.1,350),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(1280,800);renderer.setPixelRatio(1);document.body.append(renderer.domElement)
const sun=new T.DirectionalLight(0xffe8c4,2.15);sun.position.set(-25,60,-44);scene.add(sun,new T.HemisphereLight(0xd4f0ff,0x7b694c,1.55))
const geo=new T.PlaneGeometry(146,108,146,108);geo.rotateX(-Math.PI/2);geo.translate(1,0,-103)
const positions=geo.attributes.position,rgb=[],color=new T.Color()
for(let i=0;i<positions.count;i++){const x=positions.getX(i),z=positions.getZ(i),y=homeHeight(x/span,z/span)*rise;positions.setY(i,y);color.setHex(y>6.1?0xa4c574:y>0?0xb2cc8a:0xd9c49c);rgb.push(color.r,color.g,color.b)}
geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();scene.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.95})))
clubHouses(home);openHill(home)
const actors=newcomers(scene,()=>{},()=>{})
const t=40;actors.tick(new T.Vector3(20,6.9,-111),true,t)
function view(which:number){
 if(which===0){camera.position.set(21,55,-47);camera.lookAt(20,6.9,-117)}
 else if(which===1){camera.position.set(43,16,-108);camera.lookAt(40,9.3,-128)}
 else {camera.position.set(5.5,13,-116);camera.lookAt(5.5,9,-100)}
 renderer.render(scene,camera)
}
const counts=hillHamletHomes.map(h=>{
 let count=0;scene.traverse(o=>{if(o.name==='club-home-'+h.id)count++})
 const house=scene.getObjectByName('club-home-'+h.id)!,p=house.getWorldPosition(new T.Vector3()),npc=scene.getObjectByName('club-'+h.id)
 return {id:h.id,count,position:[p.x,p.y,p.z],npc:!!npc?.visible,npcError:npc?Math.hypot(npc.position.x-clubAt(h.id,t).x,npc.position.z-clubAt(h.id,t).z):null}
})
const map=paper('home',0,false).sheet,c=map.getContext('2d')!,p=projection('home')
c.save();c.setTransform(2,0,0,2,0,0);c.strokeStyle='#f6cc40';c.lineWidth=1.8;c.setLineDash([2,2])
c.strokeRect(p.x(-55.1),p.z(-109.3),10.9*p.scale,18.6*p.scale);c.setLineDash([])
c.fillStyle='#fff8de';c.fillRect(p.x(-50)-24,p.z(-113)-8,48,12)
c.font='bold 7px sans-serif';c.fillStyle='#675317';c.textAlign='center';c.fillText('새 역 후보',p.x(-50),p.z(-113))
c.strokeStyle='#287d99';c.lineWidth=2;c.beginPath();c.moveTo(p.x(16),p.z(-138));c.lineTo(p.x(16),p.z(-168));c.stroke()
c.restore()
map.id='map-proof';map.style.display='block';document.body.append(map)
view(0);Object.assign(window,{view,counts,mode:hillHamletMode(),prefix:storageKey('save')})
`}})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
 for(const mode of [4,5]){
  const p=await browser.newPage({viewport:{width:1280,height:800}}),errors=[]
  p.on('pageerror',error=>errors.push(error.message))
  await p.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({contentType:'text/html',body:'<body style="margin:0"><script>'+js.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script></body>'}):r.abort())
  await p.goto('http://127.0.0.1:9317/?hillHamlet='+mode)
  const checked=await p.evaluate(()=>({mode:window.mode,prefix:window.prefix,counts:window.counts}))
  assert.equal(checked.mode,mode,JSON.stringify(errors));assert.equal(checked.prefix,'kkuik.pilot.hill-hamlet.'+mode+'.save')
  assert.equal(checked.counts.every(h=>h.count===1&&Math.abs(h.position[1]-6.9)<1e-8),true)
  assert.equal(checked.counts[0].npc,mode===4)
  assert.ok(checked.counts.slice(1).every(h=>h.npc&&h.npcError<1e-8))
  await p.locator('canvas').first().screenshot({path:out+'/hill-'+mode+'.png'})
  if(mode===4){await p.evaluate(()=>window.view(1));await p.locator('canvas').first().screenshot({path:out+'/taeyoung-home.png'});await p.evaluate(()=>window.view(2));await p.locator('canvas').first().screenshot({path:out+'/beomjin-seoyeon.png'})}
  await p.locator('#map-proof').screenshot({path:out+'/map-'+mode+'.png'})
  assert.deepEqual(errors,[]);console.log(JSON.stringify(checked));await p.close()
 }
 console.log('PASS isolated 4-seat NPC/5-seat reserved-house scene, same geometry and projected map')
}finally{await browser.close()}
