// The pets' idle games and habits as stills, drawn with the game's own rigs.
import {build} from 'esbuild'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright'
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {commandStage} from './src/render/pet-commands/stage.ts'
 import {idleProps} from './src/render/pet-commands/idle-props.ts'
 import {idleAct} from './src/world/pet-commands/idle-acts.ts'
 import {companionModel} from './src/render/travel/travel-pet-follow.ts'
 import {contactShade} from './src/render/sky/daylight.ts'
 const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),camera=new T.PerspectiveCamera(20,1.5,.1,60)
 renderer.setSize(480,320);document.body.append(renderer.domElement);renderer.shadowMap.enabled=true
 scene.background=new T.Color(0x9fc777);camera.position.set(1.5,6,9.5);camera.lookAt(0,.45,0)
 const lawn=new T.Mesh(new T.CircleGeometry(40,40),new T.MeshStandardMaterial({color:0x86b85c}));lawn.rotation.x=-Math.PI/2;lawn.receiveShadow=true;scene.add(lawn)
 const sun=new T.DirectionalLight(0xffecd6,2.1);sun.position.set(2,6,4);sun.castShadow=true;scene.add(sun,new T.HemisphereLight(0xfff4e1,0xb8b0a0,2))
 const pets={}
 window.strip=(what,ids,times)=>{
  const stage=commandStage(),props=idleProps(scene),urls=[],key={}
  for(const p of Object.values(pets))p.root.visible=false
  const team=ids.map((id,i)=>{const m=pets[id]??=companionModel(scene,id);if(!m.root.getObjectByName('contact-shade'))contactShade(m.root,1.1)();m.root.visible=true;m.root.matrixAutoUpdate=true;m.root.position.set(-1.5,0,i);m.root.updateMatrix();return m})
  const me={x:-3,z:0,yaw:0},parts=ids.map((_,index)=>({what,centre:{x:0,z:0},turn:.7,index,count:ids.length}))
  for(let k=1,next=0;next<times.length;k++){
   const u=k/60
   stage.play(0,team,me,undefined,u,1/60,()=>0,[me],{key,act:(i,pos,_,settled)=>idleAct(parts[i],pos,u,settled)})
   if(['blanket','nap','puff'].includes(what))props.draw(what,{x:0,y:0,z:0},stage.facing(0),u,1/60)
   if(u>=times[next]){renderer.render(scene,camera);urls.push(renderer.domElement.toDataURL('image/jpeg',.9));next++}
  }
  props.hide();stage.clear();return urls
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
 for(const row of [
  ['blanket',['boksul'],[3.2,3.8,4.5,5.1,5.6,8,12.5,13.4]],
  ['nap',['curl','dragon','siru'],[3.3,6]],['nap',['tiger','boksul'],[6,13]],
  ['tag',['tiger','curl'],[3.5,4.6,5.5]],['tag',['boksul','dragon','siru'],[4.6]],
  ['pat',['boksul','tiger'],[3,3.6]],['pat',['curl','dragon','siru'],[3]],['ring',['boksul','curl'],[4]],
  ['tumble',['tiger','siru'],[3.2,3.8]],['tumble',['boksul','dragon'],[3.2]],['ring',['tiger','dragon','siru'],[5]],
  ['dizzy',['tiger'],[5,8.4,11]],['sneeze',['curl'],[3.5]],['sneeze',['curl'],[4]],['puff',['dragon'],[4.1,4.7,5.3]],
  ['zoomies',['siru'],[4,10]],['yap',['wawa'],[3,3.4]]
 ])await page.evaluate(([what,ids,times])=>{for(const url of window.strip(what,ids,times)){const i=new Image(480);i.src=url;document.body.append(i)}},row)
 await page.screenshot({path:'.local-only/pet-idle-studio.png',fullPage:true})
}finally{await browser.close()}
