// The minibus, its driver and the stop from a few sides, without the game.
import {build} from 'esbuild'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright'
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {islandBus} from './src/render/island-bus/model.ts'
 import {busDriver} from './src/render/island-bus/driver.ts'
 import {riderSize} from './src/render/island-bus/fit.ts'
 import {stopSign} from './src/render/island-bus/stop-sign.ts'
 import {busShelter} from './src/render/island-bus/shelter.ts'
 import {friend} from './src/render/people/friends.ts'
 import {selectGuestStorage} from './src/render/online/island-storage.ts'
 import {driverSeat,riderSeat,busFloor} from './src/world/island-bus/seats.ts'
 selectGuestStorage(-1)
 const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),camera=new T.PerspectiveCamera(26,1.25,.1,60)
 renderer.setSize(640,512);renderer.shadowMap.enabled=true;scene.background=new T.Color(0xbfe0ea);document.body.append(renderer.domElement)
 const deck=new T.Mesh(new T.CircleGeometry(9,40),new T.MeshStandardMaterial({color:0xc58a55}));deck.rotation.x=-Math.PI/2;deck.receiveShadow=true;scene.add(deck)
 const sun=new T.DirectionalLight(0xffecd6,2.3);sun.position.set(4,7,5);sun.castShadow=true;scene.add(sun,new T.HemisphereLight(0xfff4e1,0xb8b0a0,1.7))
 const bus=islandBus('복슬 24번'),stop=stopSign('윤꾸익 섬',1,[0,2],-1),hut=busShelter(1,[0,2]),driver=busDriver(),me=friend(scene,false),you=friend(scene,true),up=new T.Quaternion();scene.add(bus.root,stop,hut,driver.root);stop.position.set(-1.8,0,2.6);hut.position.set(-3.2,0,0);hut.rotation.y=Math.PI/2
 window.shot=(eye,aboard)=>{
  for(let i=0;i<9;i++)bus.doors.tick(!aboard,!aboard,.1)
  if(aboard){driver.root.position.set(driverSeat.x,busFloor+.14,driverSeat.z-.06);driver.root.rotation.y=0;driver.tick(1,.016,0,1);const q=riderSeat(0);me.restPose(1);for(const [who,seat] of [[me,riderSeat(1)],[you,riderSeat(0)]]){who.ridePose(1,up);who.root.scale.setScalar(riderSize);who.root.position.set(seat.x,.74-.4*riderSize,seat.z);who.root.rotation.y=0}0&&me.root.position.set(q.x,.34,q.z)}
  else{driver.root.position.set(1.3,0,2.5);driver.root.rotation.y=.8;driver.tick(1,.016,1,0);me.animate(1,0,false);me.root.position.set(1.9,0,.6);me.root.rotation.y=-.2}
  camera.position.set(...eye);camera.lookAt(-1.4,1.4,.2);renderer.render(scene,camera);return [renderer.domElement.toDataURL('image/jpeg',.9),renderer.info.render.calls,renderer.info.render.triangles]
 }
`,resolveDir:process.cwd(),loader:'ts'},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
await mkdir('.local-only',{recursive:true})
try{
 const page=await browser.newPage({viewport:{width:1920,height:1024}})
 page.on('pageerror',e=>{console.error(e.message);process.exitCode=1})
 await page.setContent('<style>body{margin:0;display:flex;flex-wrap:wrap}</style>')
 await page.addScriptTag({content:outputFiles[0].text})
 console.log(await page.evaluate(shots=>{
  const all=shots.map(([e,a])=>window.shot(e,a));document.querySelector('canvas').remove()
  for(const [url] of all){const i=new Image(640);i.src=url;document.body.append(i)}
  return all.map(a=>a.slice(1))
 },[[[6.5,3.4,8.5],false],[[1.2,2.2,11],false],[[11,2.4,.5],false],[[-9.5,2.4,.5],true],[[7,2.2,3],false],[[9.5,5.5,2],true]]))
 await page.screenshot({path:'.local-only/island-bus-studio.png'})
}finally{await browser.close()}
