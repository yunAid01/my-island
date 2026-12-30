import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'
const out=process.env.CHECK_DIR??'.local-only/dkrc-running'
await mkdir(out,{recursive:true})
// Actual resident models, pose controller, terrain props and shared banner;
// isolated WebGL stage, no full game bundle/account/API or external requests.
const js=await build({bundle:true,write:false,format:'iife',platform:'browser',stdin:{resolveDir:process.cwd(),loader:'ts',contents:`
import * as T from 'three'
import {selectGuestStorage} from './src/render/online/island-storage.ts'
import {newcomers} from './src/render/residents/club/newcomers.ts'
import {openHill} from './src/render/highland/index.ts'
import {clubAt,clubStay} from './src/world/residents/club/days.ts'
import {groupRunTiming,runners} from './src/world/residents/club/group-run.ts'
import {dkrcHandheldBannerMaterial} from './src/render/plaza/dkrc-banner.ts'
import {dkrcMonoTexture} from './src/render/plaza/dkrc-mono-texture.ts'
import {span,rise} from './src/world/harbor/harbor.ts'
selectGuestStorage(-1)
const scene=new T.Scene(),home=new T.Group();home.scale.set(span,rise,span);scene.add(home)
scene.background=new T.Color(0xb9dde2)
const w=innerWidth,h=innerHeight,camera=new T.PerspectiveCamera(45,w/h,.1,180),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(w,h);renderer.setPixelRatio(1);document.body.append(renderer.domElement)
const sun=new T.DirectionalLight(0xffedcf,2.15);sun.position.set(-30,50,-50);scene.add(sun,new T.HemisphereLight(0xe3faff,0x7b694c,1.5))
const plane=new T.Mesh(new T.PlaneGeometry(110,75),new T.MeshStandardMaterial({color:0xa5c478}));plane.rotation.x=-Math.PI/2;plane.position.set(-10,6.9,-110);scene.add(plane)
openHill(home)
const actors=newcomers(scene,()=>{},()=>{}),timing=groupRunTiming(clubStay*3)!
function sample(t:number){
 const states=runners.map(id=>clubAt(id,t)),lead=states[0]!,mid=states[1]!,yaw=lead.yaw
 actors.tick(new T.Vector3(mid.x,6.9,mid.z),true,t)
 const c=Math.cos(yaw),s=Math.sin(yaw),wide=w<h?1.75:1.15
 camera.position.set(mid.x+(s*8-c*8)*wide,6.9+4.4*wide,mid.z+(c*8+s*8)*wide)
 camera.lookAt(mid.x,8.1,mid.z);renderer.render(scene,camera)
 const roots=runners.map(id=>scene.getObjectByName('club-'+id)!),flag=roots[0]!.getObjectByName('dkrc-running-flag')!,cloth=flag.getObjectByName('dkrc-running-cloth') as T.Mesh,grip=flag.getObjectByName('dkrc-running-grip')!
 const point=grip.getWorldPosition(new T.Vector3()),hand=flag.parent!.getWorldPosition(new T.Vector3())
 return {identities:roots.map(r=>r.uuid),visible:roots.every(r=>r.visible),phase:states.every(p=>'groupRun' in p&&p.groupRun==='run'),positions:roots.map((r,i)=>Math.hypot(r.position.x-states[i]!.x,r.position.z-states[i]!.z)),shades:roots[0]!.getObjectByName('club-eye-shades')?.visible&&!roots[0]!.getObjectByName('club-shades')?.visible,jackets:roots.every(r=>r.getObjectByName('dkrc-running-jacket')?.visible),flag:flag.visible,gripError:point.distanceTo(hand),logo:cloth.material===dkrcHandheldBannerMaterial()&&cloth.material.map===dkrcMonoTexture(),tip:cloth.geometry.getAttribute('position').getZ(0),flagId:flag.uuid,hand:[hand.x,hand.y,hand.z]}
}
function close(side:boolean){
 const lead=scene.getObjectByName('club-beomjin')!,head=lead.getObjectByName('club-face')!,at=head.getWorldPosition(new T.Vector3()),yaw=lead.rotation.y+(side?.95:0)
 camera.position.set(at.x+Math.sin(yaw)*4.6,at.y+.35,at.z+Math.cos(yaw)*4.6);camera.lookAt(at);renderer.render(scene,camera)
}
Object.assign(window,{sample,close,timing,textureReady:()=>!!dkrcMonoTexture()?.image?.complete})
`}})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox']})
try{
 for(const [name,width,height] of [['pc',1280,720],['mobile',390,844]]){
  const p=await browser.newPage({viewport:{width,height}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({contentType:'text/html',body:'<body style="margin:0"><script>'+js.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script></body>'}):r.abort())
  await p.goto('http://127.0.0.1:9318/?hillHamlet=4')
  const time=await p.evaluate(()=>window.timing.run+13.5)
  const first=await p.evaluate(t=>window.sample(t),time)
  await p.waitForFunction(()=>window.textureReady(),null,{timeout:10000})
  const second=await p.evaluate(t=>window.sample(t+.12),time)
  assert.ok(second.visible&&second.phase&&second.flag&&second.jackets&&second.shades&&second.logo&&second.gripError<1e-8)
  assert.ok(second.positions.every(n=>n<1e-8));assert.deepEqual(second.identities,first.identities)
  assert.equal(second.flagId,first.flagId);assert.notDeepEqual(second.hand,first.hand);assert.notEqual(second.tip,first.tip)
  await p.screenshot({path:out+'/dkrc-run-'+name+'.png'})
  for(const k of [1,2]){await p.evaluate(t=>window.sample(t),time+.12+k*.18);await p.screenshot({path:out+'/flutter-'+name+'-'+k+'.png'})}
  for(const side of [false,true]){await p.evaluate(s=>window.close(s),side);await p.screenshot({path:out+'/glasses-'+(side?'side':'front')+'-'+name+'.png'})}
  assert.deepEqual(errors,[]);console.log(name,JSON.stringify(second));await p.close()
 }
 console.log('PASS real rig and shared handheld banner on PC and mobile')
}finally{await browser.close()}
