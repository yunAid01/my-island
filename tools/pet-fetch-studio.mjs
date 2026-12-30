// A throw of the ball and of the disc as a strip of stills, drawn with the game's own rigs.
import {build} from 'esbuild'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright'
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {commandStage} from './src/render/pet-commands/stage.ts'
 import {fetching} from './src/render/pet-commands/fetching.ts'
 import {landing} from './src/world/pet-commands/fetch.ts'
 import {companionModel} from './src/render/travel/travel-pet-follow.ts'
 import {contactShade} from './src/render/sky/daylight.ts'
 import {friend} from './src/render/people/friends.ts'
 const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),camera=new T.PerspectiveCamera(26,2,.1,60)
 renderer.setSize(640,320);document.body.append(renderer.domElement)
 scene.background=new T.Color(0x9fc777);camera.position.set(4.2,7.5,13.5);camera.lookAt(4.2,.5,.2)
 const lawn=new T.Mesh(new T.CircleGeometry(40,40),new T.MeshStandardMaterial({color:0x86b85c}));lawn.rotation.x=-Math.PI/2;scene.add(lawn)
 const sun=new T.DirectionalLight(0xffecd6,2.1);sun.position.set(2,6,4);scene.add(sun,new T.HemisphereLight(0xfff4e1,0xb8b0a0,2))
 const pets=['boksul','tiger','curl','dragon','siru'].map(id=>{const m=companionModel(scene,id);contactShade(m.root,1.1)();return m})
 const owner=friend(scene,false),floor=()=>0
 window.strip=(toy,first,times)=>{
  const stage=commandStage(),game=fetching(scene,stage,0),yaw=Math.PI/2,urls=[]
  owner.root.position.set(0,0,0);owner.root.rotation.y=yaw
  pets.forEach((p,i)=>{p.root.matrixAutoUpdate=true;p.root.position.set(-1.2+i*.25,0,(i-2)*1);p.root.rotation.set(0,yaw,0);p.root.updateMatrix()})
  const to=landing({x:0,z:0,yaw},toy,floor);game.begin({toy,to,first},owner.root,0)
  for(let k=1,next=0;next<times.length&&k<1500;k++){
   const t=k/60,me={x:0,z:0,yaw:owner.root.rotation.y}
   owner.animate(t,0,false)
   stage.play(0,pets,me,undefined,t,1/60,floor,[me],game.acts(me,t,floor));game.draw(owner,t,floor)
   if(t>=times[next]){renderer.render(scene,camera);urls.push(renderer.domElement.toDataURL('image/jpeg',.9));next++}
  }
  game.stop();stage.clear();return urls
 }
`,resolveDir:process.cwd(),loader:'ts'},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
await mkdir('.local-only',{recursive:true})
try{
 const page=await browser.newPage({viewport:{width:1920,height:1280}})
 page.on('pageerror',e=>{console.error(e.message);process.exitCode=1})
 await page.setContent('<style>body{margin:0;display:flex;flex-wrap:wrap}</style>')
 await page.addScriptTag({content:outputFiles[0].text})
 await page.evaluate(()=>{document.querySelector('canvas').remove()})
 for(const [toy,first,times] of [['ball',1,[.25,.42,.7,1.05,1.6,2,2.6,3.2,3.7,4.2,4.7]],['disc',0,[.25,.45,.8,1.4,1.95,2.12,2.25,2.7,3.4,4.1,4.9]],['disc',4,[2.12]],['ball',3,[2.6]]]){
  await page.evaluate(([toy,first,times])=>{for(const url of window.strip(toy,first,times)){const i=new Image(480);i.src=url;document.body.append(i)}},[toy,first,times])
 }
 await page.screenshot({path:'.local-only/pet-fetch-studio.png',fullPage:true})
}finally{await browser.close()}
