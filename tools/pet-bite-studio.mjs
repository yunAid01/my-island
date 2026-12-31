// "물어!" as a strip of stills: the snowman and the volley, drawn with the game's own rigs.
import {build} from 'esbuild'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright'
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {commandStage} from './src/render/pet-commands/stage.ts'
 import {snowFight} from './src/render/pet-commands/snow-fight.ts'
 import {companionModel} from './src/render/travel/travel-pet-follow.ts'
 import {contactShade} from './src/render/sky/daylight.ts'
 import {friend} from './src/render/people/friends.ts'
 const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),camera=new T.PerspectiveCamera(21,1.5,.1,60)
 renderer.setSize(480,320);document.body.append(renderer.domElement);renderer.shadowMap.enabled=true
 scene.background=new T.Color(0x9fc777);camera.position.set(3,6.5,13);camera.lookAt(1.9,.95,.3)
 const lawn=new T.Mesh(new T.CircleGeometry(40,40),new T.MeshStandardMaterial({color:0x86b85c}));lawn.rotation.x=-Math.PI/2;lawn.receiveShadow=true;scene.add(lawn)
 const sun=new T.DirectionalLight(0xffecd6,2.1);sun.position.set(2,6,4);sun.castShadow=true;scene.add(sun,new T.HemisphereLight(0xfff4e1,0xb8b0a0,2))
 const pets=['boksul','tiger','curl','dragon'].map(id=>{const m=companionModel(scene,id);contactShade(m.root,1.1)();return m})
 const owner=friend(scene,false),foe=friend(scene,true),floor=()=>0
 owner.root.rotation.y=Math.PI/2;foe.root.position.set(4,0,0);foe.root.rotation.y=.1
 window.strip=(trick,times)=>{
  const stage=commandStage(),fight=snowFight(scene,stage,0),urls=[],me={x:0,z:0,yaw:Math.PI/2}
  pets.forEach((p,i)=>{p.root.matrixAutoUpdate=true;p.root.position.set(-1.2,0,(i-1.5)*1);p.root.rotation.set(0,1.5,0);p.root.updateMatrix()})
  fight.begin({trick,target:1,first:0},[0,1,2,3],0)
  for(let k=1,next=0;next<times.length;k++){
   const t=k/60
   owner.animate(t,0,false);foe.animate(t,0,false)
   stage.play(0,pets,me,undefined,t,1/60,floor,[me],fight.acts(me,foe,t,floor));fight.draw(foe,t,floor,0)
   if(t>=times[next]){renderer.render(scene,camera);urls.push(renderer.domElement.toDataURL('image/jpeg',.9));next++}
  }
  fight.stop();stage.clear();return urls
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
 for(const row of [['snowman',[1.35,1.9,2.25,2.75,3.2,3.5,3.75,4.1,5.2,6.6,6.85,7.2]],['volley',[.9,1.4,1.75,2.1,2.9,3.3,3.7,4.6]]])
  await page.evaluate(([trick,times])=>{for(const url of window.strip(trick,times)){const i=new Image(480);i.src=url;document.body.append(i)}},row)
 await page.screenshot({path:'.local-only/pet-bite-studio.png',fullPage:true})
}finally{await browser.close()}
