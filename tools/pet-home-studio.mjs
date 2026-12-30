// The pet house and the kindergarten satchel as stills: node tools/pet-home-studio.mjs
import {build} from 'esbuild'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright'
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {petCottage} from './src/render/pet-home/house.ts'
 import {wearSatchel} from './src/render/pet-home/bag.ts'
 import {companionModel} from './src/render/travel/travel-pet-follow.ts'
 import {contactShade} from './src/render/sky/daylight.ts'
 const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),camera=new T.PerspectiveCamera(26,1.5,.1,80)
 renderer.setSize(960,640);document.body.append(renderer.domElement);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 scene.background=new T.Color(0xcfe5ec)
 const lawn=new T.Mesh(new T.CircleGeometry(40,40),new T.MeshStandardMaterial({color:0x8fbf62}));lawn.rotation.x=-Math.PI/2;lawn.receiveShadow=true;scene.add(lawn)
 const sun=new T.DirectionalLight(0xffecd6,2.6);sun.position.set(5,9,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6});scene.add(sun,new T.HemisphereLight(0xfff4e1,0xb0b898,1.9))
 const house=petCottage(scene),ids=['boksul','tiger','curl','dragon','wawa','siru']
 const pets=ids.map(id=>{const m=companionModel(scene,id);contactShade(m.root,.9)();m.root.scale.setScalar(.85);return m})
 window.sizes=()=>pets.map((p,i)=>{const s=new T.Box3().setFromObject(p.root).getSize(new T.Vector3());return ids[i]+' '+s.toArray().map(v=>v.toFixed(2)).join('x')})
 window.triangles=()=>{let n=0;house.root.traverse(o=>{if(o.isMesh)n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3});return n}
 function shot(eye,at){camera.position.set(...eye);camera.lookAt(...at);renderer.render(scene,camera);return renderer.domElement.toDataURL('image/jpeg',.92)}
 window.house=(eye,at,crowd)=>{house.root.visible=true;pets.forEach((p,i)=>{p.root.visible=!!crowd;p.root.position.set([-2.5,-1.5,1.9,.75,-.5,2.9][i],0,[2.7,3.5,2.9,3.6,2.8,3.7][i]);p.root.rotation.y=[.5,.2,-.3,-.1,.1,-.4][i];p.move(1+i,0,1/60)});return shot(eye,at)}
 let bags
 window.wear=(yaw)=>{house.root.visible=false;pets.forEach((p,i)=>{p.root.visible=true;p.root.position.set((i-2.5)*1.05,0,0);p.root.rotation.y=yaw;p.move(1+i,0,1/60)});bags??=pets.map((p,i)=>p.rig&&wearSatchel(p.rig,ids[i]==='siru'?1.25:1,ids[i]==='siru'?.62:.02));return shot([0,1.9,8.6],[0,.35,0])}
`,resolveDir:process.cwd(),loader:'ts'},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH??'/usr/bin/google-chrome',args:['--enable-unsafe-swiftshader','--no-sandbox']})
await mkdir('.local-only',{recursive:true})
try{
 const page=await browser.newPage({viewport:{width:1920,height:1280}})
 page.on('pageerror',e=>{console.error(e.message);process.exitCode=1})
 await page.setContent('<style>body{margin:0;display:flex;flex-wrap:wrap}</style>');await page.addScriptTag({content:outputFiles[0].text})
 console.log(await page.evaluate(()=>[...window.sizes(),window.triangles()]))
 await page.evaluate(()=>{document.querySelector('canvas').remove();const add=url=>{const i=new Image(960);i.src=url;document.body.append(i)}
  add(window.house([3.5,3.2,10],[0,1.05,.4],true));add(window.house([7.5,3.6,4],[0,1,0]));add(window.house([0,1.6,7.5],[0,1.15,0]));add(window.house([-6,3.6,-6.5],[0,1,0]))
  add(window.wear(Math.PI*.85));add(window.wear(.35));add(window.wear(Math.PI/2))})
 await page.screenshot({path:'.local-only/pet-home-studio.png',fullPage:true})
}finally{await browser.close()}
