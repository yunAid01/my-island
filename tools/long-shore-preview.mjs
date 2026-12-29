import {mkdir} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'
// The real home scene from the air and at eye level, without account or network.
const out=process.env.CHECK_DIR??'.local-only/long-shore',only=process.argv[2]?.split(',')
await mkdir(out,{recursive:true})
const js=await build({bundle:true,write:false,format:'iife',platform:'browser',stdin:{resolveDir:process.cwd(),loader:'ts',contents:`
import * as T from 'three'
import {selectGuestStorage} from './src/render/island-storage.ts'
import {homeScene} from './src/app/scenes/home-scene.ts'
import {daylight} from './src/render/daylight.ts'
import {openHill} from './src/render/highland/index.ts'
import {seaBridge} from './src/render/highland/bridge.ts'
import {harborTown} from './src/render/harbor-town/index.ts'
import {wideIsland} from './src/render/island-wide/index.ts'
import {friendsGreen} from './src/render/residents/couple/green.ts'
import {clubHouses} from './src/render/residents/club/houses.ts'
import {longShoreWalks} from './src/render/highland/long-shore.ts'
import {friend} from './src/render/friends.ts'
import {pier} from './src/render/pier.ts'
import {span,rise} from './src/world/harbor.ts'
import {walkingGround} from './src/world/journey.ts'
import {paper} from './src/render/isle-map/background.ts'
selectGuestStorage(-1)
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(innerWidth,innerHeight)
renderer.shadowMap.enabled=true;document.body.append(renderer.domElement)
const scene=new T.Scene();scene.background=new T.Color(0xbfe6f2)
const lights=daylight(scene,1024),{home,water}=homeScene(scene)
pier(home,'home',0)
home.scale.set(span,rise,span)
const harbor=harborTown(home),wide=wideIsland(home,()=>{});openHill(home,undefined,wide.tide);seaBridge(home);friendsGreen(home);clubHouses(home);longShoreWalks(home)
while(wide.build()||harbor.build());
water(3)
const me=friend(scene,false).root
Object.assign(window,{map:()=>paper('home',0).sheet.toDataURL(),shot(eye:number[],at:number[],who?:number[]){
 const c=new T.PerspectiveCamera(45,innerWidth/innerHeight,.3,900);c.position.set(...eye as [number,number,number]);c.lookAt(...at as [number,number,number])
 me.visible=!!who;if(who)me.position.set(who[0]!,walkingGround('home',0,who[0]!,who[1]!)??0,who[1]!)
 lights.update('home',new T.Vector3(...at as [number,number,number]),false,1,Date.parse('2026-12-24T03:00Z'))
 renderer.render(scene,c);return {calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}
}})
`}})
const views={
 air:[[6,690,210],[6,0,6]],south:[[0,95,265],[0,0,125]],rim:[[37,12.2,-134.5],[40,6.2,-155],[37.5,-143]],rim2:[[24,14,-172],[44,6,-160]],north:[[5,75,-290],[2,0,-165]],
 west:[[-104,30,214],[-52,0,160],[-72,176]],east:[[104,17,184],[85,0,138],[84,150]],
 boards:[[6,9,-184],[-6,0,-164],[-9,-162]],cove:[[60,16,-214],[22,0,-172],[40,-184]],fork:[[-88,13,70],[-101,0,44],[-97,57]],friends:[[96,13,116],[82,0,97],[88,97]],lane:[[-66,9,128],[-79,0,100],[-79,112]],quay:[[7,6,-173],[-3,-1,-162],[-4,-162.2]],join:[[84,7,108],[81.5,0,99.5]],east2:[[108,8,60],[111,0,44]],sand:[[52,9,-180],[36,-1,-167],[36.4,-169]],
 coveW:[[-66,9,92],[-56,0,70]],coveW2:[[-44,10,92],[-58,0,72]],coveE:[[64,9,122],[74,0,100]],coveE2:[[92,12,112],[70,0,96]],
 bench:[[22,6,196],[6,0,182],[9.2,184]],home:[[-190,60,232],[-226,0,128],[-214,140]],isles:[[250,95,215],[245,0,110]],creek:[[262,70,40],[240,0,-60]],heart:[[-215,85,18],[-222,0,-85]],wash:[[-79,4.5,203],[-62,-1,190],[-66,189]],span:[[-128,9,96],[-160,-1,92],[-140,84]]
}
// Laps of the shore: one look inland from the water every few steps.
if(process.env.LAP){
 const {longCoasts}=await import('../src/world/homestead/long-shore.ts'),{capeCoasts}=await import('../src/world/homestead/capes.ts')
 const lines=[...longCoasts.map(c=>c.line),...capeCoasts],every=Number(process.env.LAP)
 lines.forEach((line,n)=>{const turn=Math.sign(line.reduce((sum,[a,b],i)=>{const [u,v]=line[(i+1)%line.length];return sum+a*v-u*b},0));for(let i=0,k=0;i<line.length;i+=every,k++){
  const [x,z]=line[i],[a,b]=line[(i+3)%line.length],l=Math.hypot(a-x,b-z)||1,u=turn*(b-z)/l,v=-turn*(a-x)/l
  views['lap'+n+'-'+String(k).padStart(2,'0')]=[[x+u*15,9,z+v*15],[x-u*8,1,z-v*8]]
 }})
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
 const p=await browser.newPage({viewport:{width:1280,height:800}});p.on('pageerror',e=>{console.log('ERR',e.message);process.exitCode=1})
 await p.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({contentType:'text/html',body:'<body style="margin:0"><script>'+js.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script></body>'}):r.abort())
 await p.goto('http://preview.local/',{timeout:120000})
 for(const [name,view] of Object.entries(views)){
  if(only&&!only.includes(name)&&!(process.env.LAP&&name.startsWith('lap')))continue
  console.log(name,JSON.stringify(await p.evaluate(v=>window.shot(...v),view)))
  await p.screenshot({path:out+'/'+name+'.jpg',type:'jpeg',quality:88,timeout:90000})
 }
 const {writeFile}=await import('node:fs/promises')
 await writeFile(out+'/map.png',Buffer.from((await p.evaluate(()=>window.map())).split(',')[1],'base64'))
}finally{await browser.close()}
