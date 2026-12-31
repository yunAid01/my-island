// Every way of sitting as stills, drawn with the game's own characters.
import {build} from 'esbuild'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright'
const out=process.argv[2]??'.local-only/sit-studio.png'
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {friend} from './src/render/people/friends.ts'
 import {dressPlayer} from './src/render/player-clothes/runtime.ts'
 import {indoorPlay} from './src/render/room/indoor-play.ts'
 import {furnitureModel} from './src/render/furniture/furniture.ts'
 const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),camera=new T.PerspectiveCamera(20,1,.1,60)
 renderer.setSize(420,420);renderer.shadowMap.enabled=true
 scene.background=new T.Color(0x9fc777)
 const lawn=new T.Mesh(new T.CircleGeometry(40,40),new T.MeshStandardMaterial({color:0x86b85c}));lawn.rotation.x=-Math.PI/2;lawn.receiveShadow=true;scene.add(lawn)
 const sun=new T.DirectionalLight(0xffecd6,2.1);sun.position.set(2,6,4);sun.castShadow=true;scene.add(sun,new T.HemisphereLight(0xfff4e1,0xb8b0a0,2))
 const wood=new T.MeshStandardMaterial({color:0xb06a3c}),bench=new T.Mesh(new T.BoxGeometry(1.8,.12,.62),wood);bench.receiveShadow=true;scene.add(bench)
 const level=new T.Quaternion(),pair=[friend(scene,false),friend(scene,true)]
 let room
 window.shot=(kind,wear,t,view)=>{
  const a=pair[view.who??0];for(const p of pair)p.root.visible=p===a
  dressPlayer(a.root,wear||undefined);a.root.position.set(0,0,0);a.root.rotation.set(0,0,0)
  a.animate(t,0,false,0);a.play('',t,9,0);bench.visible=false
  if(['ride','rest','swing-rope'].includes(kind)){
   bench.visible=true;bench.position.set(0,.5-.06,0);a.root.position.y=.1
   if(kind==='ride'||!a.restPose)a.ridePose(t,level);else a.restPose(t,kind==='rest'?'lap':.76)
  }else if(kind.startsWith('room')){
   const index=+kind.slice(4),piece={index,turn:0,x:0,z:0}
   room=furnitureModel(scene,index)
   const play=indoorPlay(()=>{});a.root.position.set(0,0,1.5);a.root.rotation.y=Math.PI;play.use(piece,a.root,0);a.root.rotation.y=0
   for(let i=0;i<80;i++)play.update(1/60,false)
   a.animate(t-.1,0,false,0);play.draw(new Map(),t,1/60,0);play.pose();a.animate(t,0,false,0);play.pose()
  }else a.play(kind,t,9,0)
  const r=view.far??7.2,q=view.yaw;camera.position.set(r*Math.sin(q),view.high??2.1,r*Math.cos(q));camera.lookAt(0,1.05,0)
  renderer.render(scene,camera);const url=renderer.domElement.toDataURL('image/jpeg',.92)
  a.root.position.set(0,0,0);room?.removeFromParent();room=undefined;return url
 }
`,resolveDir:process.cwd(),loader:'ts'},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']})
await mkdir('.local-only',{recursive:true})
const front={yaw:.45},side={yaw:1.45},park={yaw:-.45,who:1}
const rows=process.argv[3]?JSON.parse(process.argv[3]):[
 ['rest',0,1,front],['rest',0,1.6,side],['rest',0,2.4,park],['swing-rope',0,1,front],
 ['chair',0,1,front],['chair',0,1,side],['picnic',0,1,front],['swing',0,1,front],
 ['sled',0,1,front],['room0',0,1,front],['room3',0,1,side],['room7',0,1,front],
 ['rest',89+38,1,front],['chair',127,1,front],['rest',125,1,front],['ride',0,1,front]
]
try{
 const page=await browser.newPage({viewport:{width:1680,height:840}})
 page.on('pageerror',e=>{console.error(e.message);process.exitCode=1})
 await page.setContent('<style>body{margin:0;display:flex;flex-wrap:wrap}</style>')
 await page.addScriptTag({content:outputFiles[0].text})
 for(const row of rows)await page.evaluate(([k,w,t,v])=>{const i=new Image(420);i.src=window.shot(k,w,t,v);document.body.append(i)},row)
 await page.screenshot({path:out,fullPage:true})
}finally{await browser.close()}
