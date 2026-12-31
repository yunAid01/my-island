// Every island's toy hammer drawn by the real rig: its look, its whirl and its
// slam. Sheets go to .local-only/hammer-kinds/.  node tools/hammer-kinds-review.mjs [kind ...]
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {hammerKinds} from '../src/world/monsters/hammer-kinds.ts'
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {friend} from './src/render/people/friends.ts'
 import {hammerPart} from './src/render/hammer-play/part.ts'
 import {malletModel} from './src/render/hammer-play/models.ts'
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(innerWidth,innerHeight);document.body.append(renderer.domElement)
 const scene=new T.Scene();scene.background=new T.Color(0xe3f0cc)
 const sun=new T.DirectionalLight(0xffebd1,2);sun.position.set(-3,6,4);scene.add(new T.HemisphereLight(0xfff3d5,0x9cadc5,2),sun)
 const ground=new T.Mesh(new T.PlaneGeometry(40,40),new T.MeshStandardMaterial({color:0xbcca88}));ground.rotation.x=-Math.PI/2;scene.add(ground)
 const a=friend(scene,false),b=friend(scene,true);a.root.position.x=-.75;b.root.position.x=.75;a.root.rotation.y=Math.PI/2;b.root.rotation.y=-Math.PI/2
 const camera=new T.PerspectiveCamera(40,innerWidth/innerHeight,.1,60),show=new T.Group();scene.add(show)
 window.ready=hammerPart
 window.look=kind=>{a.root.visible=b.root.visible=false;show.clear();const m=malletModel(show,kind).mallet;m.rotation.set(.1,.75,.12);camera.position.set(0,1.2,2.6);camera.lookAt(0,.72,0);renderer.render(scene,camera)}
 window.frame=(kind,age,crush)=>{
  show.clear();a.root.visible=b.root.visible=true;camera.position.set(0,5,11);camera.lookAt(0,2.4,0)
  for(const p of [a,b])p.animate(age,0,false,0)
  a.play('hammer',age,age,0,undefined,undefined,{kind,power:age>1?undefined:1,reach:1.5})
  b.play('',age,0,0,undefined,undefined,crush===undefined?{}:{crush:{power:1,age:crush}})
  renderer.render(scene,camera)
 }
`,resolveDir:process.cwd(),loader:'ts'},bundle:true,format:'esm',write:false})
const out='.local-only/hammer-kinds';await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}),errors=[]
const p=await browser.newPage({viewport:{width:480,height:432}});p.on('pageerror',e=>errors.push(e.message))
await p.setContent('<body style="margin:0"></body>');await p.addScriptTag({type:'module',content:outputFiles[0].text});await p.waitForFunction(()=>window.ready);await p.evaluate(()=>window.ready)
const wanted=process.argv.slice(2).map(Number)
for(const [kind,{id}] of hammerKinds.entries()){
 if(wanted.length&&!wanted.includes(kind))continue
 const shot=name=>p.screenshot({path:`${out}/${id}-${name}.png`})
 await p.evaluate(k=>window.look(k),kind);await shot('look')
 for(const [i,held] of [.8,2.3,3.9,5.2,6.3,6.55].entries()){await p.evaluate(([k,h])=>window.frame(k,1+h),[kind,held]);await shot('whirl-'+i)}
 for(const [i,age] of [.1,.2,.3,.4,.5,.75].entries()){await p.evaluate(([k,s])=>window.frame(k,s,s>.33?s-.33:undefined),[kind,age]);await shot('slam-'+i)}
}
await browser.close();if(errors.length)throw Error(errors.join('\n'))
