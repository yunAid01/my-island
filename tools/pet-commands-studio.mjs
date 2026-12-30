// Close-ups of every order at a few moments, drawn with the game's own rigs.
import {build} from 'esbuild'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright'
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {commandStage} from './src/render/pet-commands/stage.ts'
 import {companionModel} from './src/render/travel/travel-pet-follow.ts'
 import {contactShade} from './src/render/sky/daylight.ts'
 const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),camera=new T.PerspectiveCamera(24,2,.1,60)
 renderer.setSize(640,320);document.body.append(renderer.domElement)
 scene.background=new T.Color(0x9fc777);camera.position.set(0,2.6,11);camera.lookAt(0,.75,.4)
 const lawn=new T.Mesh(new T.CircleGeometry(40,40),new T.MeshStandardMaterial({color:0x86b85c}));lawn.rotation.x=-Math.PI/2;scene.add(lawn)
 const sun=new T.DirectionalLight(0xffecd6,2.1);sun.position.set(2,6,4);scene.add(sun,new T.HemisphereLight(0xfff4e1,0xb8b0a0,2))
 const pets=['boksul','tiger','curl','dragon','siru'].map(id=>{const m=companionModel(scene,id);contactShade(m.root,1.1)();return m})
 const post=new T.Mesh(new T.CylinderGeometry(.3,.4,1.7),new T.MeshStandardMaterial({color:0xe78a4a}));post.position.set(0,.85,-.6);scene.add(post)
 window.shot=(command,until)=>{
  const stage=commandStage(),owner={x:0,z:-.6,yaw:0},order={command,start:0,x:0,z:-.6},floor=()=>0
  pets.forEach((p,i)=>{p.root.matrixAutoUpdate=true;p.root.position.set((i-2)*1.4,0,i===2?.2:1.2);p.root.rotation.set(0,0,0);p.move(0,0,.016);p.root.updateMatrix()})
  for(let t=0;t<=until;t+=1/60)stage.play(0,pets,owner,order,t,1/60,floor,[owner])
  renderer.render(scene,camera);const url=renderer.domElement.toDataURL('image/jpeg',.9);stage.clear();return url
 }
`,resolveDir:process.cwd(),loader:'ts'},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
await mkdir('.local-only',{recursive:true})
try{
 const page=await browser.newPage({viewport:{width:1960,height:1700}})
 page.on('pageerror',e=>{console.error(e.message);process.exitCode=1})
 await page.setContent('<style>body{margin:0;display:flex;flex-wrap:wrap}</style>')
 await page.addScriptTag({content:outputFiles[0].text})
 await page.evaluate(shots=>{
  const urls=shots.map(([c,t])=>window.shot(c,t));document.querySelector('canvas').remove()
  for(const url of urls){const i=new Image(640);i.src=url;document.body.append(i)}
 },[['attention',.5],['attention',3],['sit',2],['hello',.9],['hello',1.8],['spin',1],['jump',.35],['roll',.55],['roll',.9],['dance',3],['play',2],['play',6.2],['play',9],['spin',2.65],['roll',3.3]])
 await page.screenshot({path:'.local-only/pet-orders-studio.png'})
}finally{await browser.close()}
