import {mkdir} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'
// The real home scene from the air and at eye level, without account or network.
const out=process.env.CHECK_DIR??'.local-only/long-shore',only=process.argv[2]?.split(',')
await mkdir(out,{recursive:true})
const js=await build({bundle:true,write:false,format:'iife',platform:'browser',stdin:{resolveDir:process.cwd(),loader:'ts',contents:`
import * as T from 'three'
import {selectGuestStorage} from './src/render/online/island-storage.ts'
import {homeScene} from './src/app/scenes/home-scene.ts'
import {daylight} from './src/render/sky/daylight.ts'
import {openHill} from './src/render/highland/index.ts'
import {seaBridge} from './src/render/highland/bridge.ts'
import {harborTown} from './src/render/harbor-town/index.ts'
import {wideIsland} from './src/render/island-wide/index.ts'
import {friendsGreen} from './src/render/residents/couple/green.ts'
import {clubHouses} from './src/render/residents/club/houses.ts'
import {longShoreWalks} from './src/render/highland/long-shore.ts'
import {friend} from './src/render/people/friends.ts'
import {pier} from './src/render/sea/pier.ts'
import {setWestStationLayout,station,stationTreeMap} from './src/world/city/city.ts'
import {westStationApproach,westStationReserved} from './src/world/homestead/west-station-geometry.js'
import {grandStation} from './src/render/grand-station/index.ts'
import {hillPark} from './src/render/highland/park/index.ts'
import {sportsCourts} from './src/render/sports/index.ts'
import {lighthouse} from './src/render/highland/lighthouse.ts'
import {span,rise} from './src/world/harbor/harbor.ts'
import {walkingGround} from './src/world/travel/journey.ts'
import {busRide} from './src/render/island-bus/ride.ts'
import {paper} from './src/render/isle-map/background.ts'
selectGuestStorage(-1)
// The four-world island, as it is played: WEST=0 shows the older layout.
const west=${process.env.WEST!=='0'};setWestStationLayout(west)
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(innerWidth,innerHeight)
renderer.shadowMap.enabled=true;document.body.append(renderer.domElement)
const scene=new T.Scene();scene.background=new T.Color(0xbfe6f2)
const lights=daylight(scene,1024),{home,water}=homeScene(scene)
pier(home,'home',0)
home.scale.set(span,rise,span)
const harbor=harborTown(home),wide=wideIsland(home,()=>{});openHill(home,west?{lanes:[westStationApproach],reserved:westStationReserved,treeMap:stationTreeMap}:undefined,wide.tide);hillPark(home);lighthouse(home);grandStation(home,station);seaBridge(home);friendsGreen(home);clubHouses(home);longShoreWalks(home)
const bus=busRide(home,()=>{});
const courts=sportsCourts({home,scene,live:null,me:()=>0,actors:()=>[],now:()=>0,notice:()=>{}});while(courts.build());
while(wide.build()||harbor.build()||bus.build());
water(3)
const me=friend(scene,false).root
Object.assign(window,{map:()=>paper('home',0).sheet.toDataURL(),shot(eye:number[],at:number[],who?:number[]){
 const c=new T.PerspectiveCamera(45,innerWidth/innerHeight,.3,900);c.position.set(...eye as [number,number,number]);c.lookAt(...at as [number,number,number])
 me.visible=!!who;if(who)me.position.set(who[0]!,walkingGround('home',0,who[0]!,who[1]!)??0,who[1]!)
 lights.update('home',new T.Vector3(...at as [number,number,number]),false,1,Date.parse('2026-12-24T03:00Z'))
 bus.frame(c);for(let i=0;i<2;i++)bus.carry({players:[{root:me}],active:0,role:0,live:false,free:false,t:3+i*.1})
 renderer.render(scene,c);return {calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}
}})
`}})
const views={
 air:[[6,690,210],[6,0,6]],south:[[0,95,265],[0,0,125]],rim:[[37,12.2,-134.5],[40,6.2,-155],[37.5,-143]],rim2:[[24,14,-172],[44,6,-160]],north:[[5,75,-290],[2,0,-165]],
 west:[[-104,30,214],[-52,0,160],[-72,176]],east:[[104,17,184],[85,0,138],[84,150]],
 boards:[[6,9,-184],[-6,0,-164],[-9,-162]],cove:[[60,16,-214],[22,0,-172],[40,-184]],fork:[[-88,13,70],[-101,0,44],[-97,57]],friends:[[96,13,116],[82,0,97],[88,97]],lane:[[-66,9,128],[-79,0,100],[-79,112]],quay:[[7,6,-173],[-3,-1,-162],[-4,-162.2]],join:[[84,7,108],[81.5,0,99.5]],east2:[[108,8,60],[111,0,44]],sand:[[52,9,-180],[36,-1,-167],[36.4,-169]],
 coveW:[[-66,9,92],[-56,0,70]],coveW2:[[-44,10,92],[-58,0,72]],coveE:[[64,9,122],[74,0,100]],coveE2:[[92,12,112],[70,0,96]],
 meet:[[49,13.5,-116],[61.5,6,-137],[53,-125]],cliff:[[74,10,-150],[60,2,-134]],foot:[[78,5,-148],[67,0,-160]],meetW:[[-46,12,-122],[-60,6,-134]],endW:[[-46,12,-84],[-37,6,-70]],endE:[[43,12,-82],[53,6,-72]],pierTop:[[16,12,-138],[16,6,-152]],islet:[[84,14,-146],[92,6,-160]],light:[[120,16,-148],[168,19,-194]],lightS:[[174,24,-148],[170,17,-195]],lightN:[[192,30,-233],[170,17,-195]],lightSea:[[122,3,-203],[170,15,-195]],lightFoot:[[156,13,-176],[168,9,-194],[158,-187]],lightTop:[[178,38,-178],[170,24,-195]],gallery:[[158,27,-181],[169,22,-195],[163.6,-193]],bridgeA:[[112,13,-139],[88,5,-150]],bridgeB:[[118,14,-190],[136,6,-178]],restRock:[[97,16,-148],[97,6.5,-162.5],[95.5,-159.5]],lightAir:[[100,95,-95],[96,0,-140]],hillGate:[[62,15,-116],[78,6.5,-140],[74.2,-133.8]],stairs:[[62,6,-62],[52,4,-70]],hillS:[[0,22,-40],[0,7,-72]],
 express:[[-38,16,-128],[-53,7,-146]],express2:[[-70,8,-160],[-52,5,-142]],stationW:[[-36,18,-80],[-55,7,-100]],bridgeN:[[50,12,-168],[60,7,-164]],bridgeS:[[50,12,-154],[61,7,-159]],hillW:[[-30,14,-50],[-42,6,-72]],hillW2:[[-52,18,-52],[-40,6,-72]],hamlet:[[-50,10,96],[-38,0,77]],quayE:[[24,12,98],[34,0,84]],waterpark:[[-48,14,112],[-52,0,86]],harbor:[[0,30,135],[0,0,92]],pierN:[[34,8,-176],[24,2,-164]],pierS:[[16,10,-176],[16,0,-160]],home0:[[-198,9,132],[-211,0,122]],park:[[-22,20,-88],[-22,7,-112]],crossW:[[-92,8,34],[-101,0,43]],crossE:[[100,8,30],[110,0,42]],tunnelW:[[-50,10,-44],[-38,2,-56]],tunnelE:[[62,10,-48],[50,2,-60]],pond:[[-56,14,20],[-66,0,0]],
 sea1:[[88,13,146],[77.4,0,160],[79,152]],sea2:[[68,4,172],[77,.8,160.5]],sea3:[[77.4,22,157],[77.4,0,158.5]],sea4:[[81,3,165.5],[76.5,.6,161]], browJ5:[[24,12,-58],[18,7,-64]], browJ1:[[17,11,-52],[19,7,-63.5]],browJ2:[[47,11,-62],[50,7,-71]],browJ3:[[-46,11,-62],[-37,7,-70]],browJ4:[[-24,10,-56],[-18,6.5,-67]], wallsW:[[-38,9,92],[-38,1,72]],wallsN:[[-38,9,56],[-38,1,74]],quayWall:[[40,8,98],[40,1,80]],quayWall2:[[58,10,92],[46,1,78]],brow:[[30,18,-44],[31,6,-64]],browE:[[44,16,-84],[42,6,-68]], falls:[[0,16,-36],[0,6,-66]],fallsW:[[-22,13,-48],[-24,6,-66]],fallsE:[[18,12,-48],[16,6,-64]],fallsTop:[[0,20,-90],[0,5,-64]],fallsN:[[-30,16,-84],[-28,6,-64]],
 dawnAir:[[-79,48,49],[-79,0,47]],mornAir:[[86,48,49],[86,0,47]],shineAir:[[92,48,-38],[92,0,-40]],gatherAir:[[17,48,77],[17,0,75]],westAir:[[-58,75,42],[-58,0,38]],eastAir:[[56,75,42],[56,0,38]],mineAir:[[56,75,-32],[56,0,-36]],plazaAir:[[0,95,14],[0,0,10]],streetAir:[[0,95,62],[0,0,58]],northAir:[[0,95,-30],[0,0,-34]],hillAir:[[0,110,-105],[0,6,-109]],hillEastAir:[[38,75,-108],[38,7,-112]],southAir:[[0,95,110],[0,0,106]],squareAir:[[-68.5,46,-37],[-68.5,0,-38.5]],square:[[-60,13,-19],[-70,0,-41]],squareE:[[-52,7,-27],[-70,1,-41]],depot:[[-58,9,-25],[-65,1.6,-41]],depotE:[[-55,4,-33],[-65,1.8,-42]],depotW:[[-76,5,-31],[-65,1.6,-42]],depotFront:[[-62.6,3,-31.5],[-65,1.9,-42.4]],depotAir:[[-64,34,-22],[-66,0,-40]],mouthW:[[-73,4.5,-50],[-63,2.4,-60]],mouthWS:[[-60,6,-48],[-62.5,2.4,-61]],mouthWT:[[-70,13,-52],[-61,3,-62]],mouthE:[[66,4.5,-50],[56.5,2.4,-60]],mouthET:[[62,13,-48],[55,3,-62]],shoulder:[[-84,24,-52],[-54,4,-74]],shoulderTop:[[-58,40,-52],[-54,3,-72]],shoulderIn:[[-44,13,-82],[-60,6,-66]],shoulderS:[[-66,13,-44],[-55,6,-64]],slopeA:[[-19,10.5,-60],[-26,6,-67],[-25,-66.4]],slopeB:[[-49,7,-50],[-41.5,3,-59]],slopeC:[[-33,9,-54],[-28,5.5,-65]],slopeD:[[-41,5.6,-53],[-30,5.8,-62],[-36.5,-58.4]],slopeN:[[-52,15,-78],[-34,3,-60]],slopeFoot:[[-60,9,-32],[-46,1,-46],[-48,-44]],slopeEye:[[-30,4.2,-44],[-33,3,-61]],slopeAir:[[-36,62,-40],[-36,0,-56]],slope:[[-62,20,-26],[-36,3,-60]],slopeE:[[-14,13,-42],[-36,3,-62]],slopeTop:[[-34,17,-92],[-28,5,-64]],
 hillYard:[[10,15,-96],[36,6,-126],[17.5,-122]],yardGate:[[11,11,-122],[26,7,-130],[17.5,-128]],hillSeaGate:[[13.5,11,-127],[24,7,-137],[17,-133]],hillMain:[[-34,17,-98],[4,5,-113],[-20,-109.5]],hillStairs:[[31,14,-66],[19,6,-92],[22.4,-74]],hillSpine:[[27,15,-99],[13,6,-118],[17,-106]],hillLight:[[66,13,-104],[78,6.5,-130],[74.2,-112]],sportsAir:[[112,95,-40],[112,2,-106]],sportsHigh:[[112,190,-104],[112,0,-106]],sportsGate:[[60,11.5,-98],[74,7.5,-105],[63,-104.5]],sportsRoad:[[90,12.5,-94],[112,7,-107],[100,-104.5]],sportsCup:[[130,11,-95],[141,7.5,-106],[134.5,-104.5]],sportsSea:[[146,10.5,-102],[157,6.5,-111],[150.5,-109]],sportsShore:[[128,9,-58],[108,2,-82]],sportsNorth:[[84,14,-160],[104,4,-130]],sportsStand:[[108,9.6,-86],[97.7,7.6,-94]],sportsBay:[[70,8,-62],[90,2,-78]],sportsNeck:[[74,16,-136],[64,6,-116]],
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
