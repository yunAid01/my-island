// The three friends from the user's drawing as stills: node tools/newcomer-studio.mjs [out.png] [faces|close|poses|clothes|group]
import {build} from 'esbuild'
import {mkdir} from 'node:fs/promises'
import {dirname} from 'node:path'
import {chromium} from 'playwright'
const [out='.local-only/newcomers.png',mode='faces']=process.argv.slice(2)
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {newcomersReady} from './src/render/pets/newcomers/model.ts'
 import {openSewingRoom} from './src/render/pets/pet-model.ts'
 import {sewPetSuit} from './src/render/pets/pet-sewing.ts'
 import {petClothes} from './src/world/pets/pet-clothes.ts'
 import {performanceAt} from './src/world/pets/pet-skills.ts'
 import {companionModel} from './src/render/travel/travel-pet-follow.ts'
 import {contactShade,daylight} from './src/render/sky/daylight.ts'
 openSewingRoom(sewPetSuit)
 const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),camera=new T.PerspectiveCamera(20,2,.1,60)
 renderer.setPixelRatio(2);renderer.setSize(900,450);renderer.shadowMap.enabled=true;renderer.toneMapping=T.NoToneMapping;document.body.append(renderer.domElement)
 scene.background=new T.Color(0xcfe5ec);daylight(scene,1024)
 const lawn=new T.Mesh(new T.CircleGeometry(40,40),new T.MeshStandardMaterial({color:0x8fbf62}));lawn.rotation.x=-Math.PI/2;lawn.receiveShadow=true;scene.add(lawn)
 window.go=async()=>{
  await newcomersReady();const t0=performance.now()
  const three=['nyang','tosil','mongsil'].map(id=>companionModel(scene,id)),took=performance.now()-t0
  for(const m of three)contactShade(m.root,1.1)()
  const count=m=>{let n=0,d=0;m.root.traverse(o=>{if(o.isMesh&&o.visible){d++;n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3}});return d+' meshes '+Math.round(n)+' triangles'}
  window.info=[took.toFixed(0)+' ms to sculpt',...three.map(count)]
  const urls=[],snap=(eye,at)=>{camera.position.set(...eye);camera.lookAt(...at);renderer.render(scene,camera);urls.push(renderer.domElement.toDataURL('image/jpeg',.93))}
  const line=(pets,yaw,step=(p,i)=>p.move(.9,0,.016))=>{pets.forEach((p,i)=>{p.root.position.set((i-(pets.length-1)/2)*1.5,0,0);p.root.rotation.y=yaw;step(p,i)})}
  window.test={three,line,snap}
  const mode=${JSON.stringify(mode)}
  if(mode==='faces')for(const yaw of [0,.6,Math.PI/2,Math.PI]){line(three,yaw);snap([0,1.9,8.4],[0,.72,0])}
  if(mode==='close')three.forEach((p,i)=>{for(const o of three)o.root.visible=o===p;p.root.position.set(0,0,0);for(const yaw of [0,-.7]){p.root.rotation.y=yaw;p.move(.9,0,.016);snap([0,1.5,4.7],[0,.75,0])}})
  if(mode==='poses'){
   for(const k of [7,11,16,24])(line(three,.9,p=>{for(let i=0;i<k;i++)p.move(1+i/60,.045,1/60)}),snap([0,1.9,8.4],[0,.72,0]))
   line(three,.3,(p,i)=>p.move(1,0,.016,performanceAt(['song','spin','love'][i],1.2).pose));snap([0,1.9,8.4],[0,.9,0])
   line(three,0,p=>p.move(2.65,0,.016));snap([0,1.9,8.4],[0,.72,0])
  }
  if(mode==='clothes')for(let n=0;n<petClothes.length;n+=5){if(!petClothes[n])continue;line(three,.35,p=>{p.dress('shop-'+n);p.move(.9,0,.016)});snap([0,2.6,8.4],[0,.8,0])}
  if(mode==='group'){const old=['boksul','tiger','curl','wawa','dragon'].map(id=>{const m=companionModel(scene,id);contactShade(m.root,1.1)();return m});const all=[...old.slice(0,2),...three,...old.slice(2)];all.forEach((p,i)=>{p.root.position.set((i-3.5)*1.2,0,i%2?.3:0);p.root.rotation.y=.1;p.move(.9,0,.016)});for(const [eye,at] of [[[0,2.4,14.5],[0,.7,0]],[[0,7,12.5],[0,.5,0]]])snap(eye,at)}
  renderer.domElement.remove();for(const u of urls){const i=new Image(900);i.src=u;document.body.append(i);await i.decode()}
  return window.info
 }
`,resolveDir:process.cwd(),loader:'ts'},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--no-sandbox']})
await mkdir(dirname(out),{recursive:true})
try{
 const page=await browser.newPage({viewport:{width:1800,height:450},deviceScaleFactor:+(process.env.SCALE??1)})
 page.on('pageerror',e=>{console.error(e.message);process.exitCode=1})
 await page.setContent('<style>body{margin:0;display:flex;flex-wrap:wrap;align-items:flex-start}</style>');await page.addScriptTag({content:outputFiles[0].text})
 console.log(await page.evaluate(()=>window.go()))
 await page.screenshot({path:out,fullPage:true})
}finally{await browser.close()}
