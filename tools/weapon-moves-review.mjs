// Every weapon's own set of strokes, drawn by the real figure and the real fight stage as one string of quick
// presses. A sheet per weapon goes to .local-only/weapon-moves/: a row per stroke, time running to the right.
// node tools/weapon-moves-review.mjs [style ...]      FOE=1 puts a monster in front, SIDE=1 looks from the side
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
const styles=process.argv.slice(2),all=['sword','spear','lava','amazon','desert','moon','sky','ice','deep','squirrel']
const cell=[230,215],times=[.03,.07,.12,.16,.21,.26,.31,.36,.42]
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {friend} from './src/render/people/friends.ts'
 import './src/render/combat/stage.ts'
 import {fight} from './src/render/combat/load.ts'
 import {movesOf} from './src/world/combat/moves.ts'
 import {paced,swingTime} from './src/world/combat/beat.ts'
 import {monster} from './src/render/monsters/monster.ts'
 import {impact} from './src/render/combat/impact.ts'
 import {wildHealth} from './src/render/wildlife/wild-health.ts'
 let now=5e6;performance.now=()=>now
 const [w,h]=${JSON.stringify(cell)},times=${JSON.stringify(times)}
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});document.body.append(renderer.domElement);renderer.setScissorTest(true)
 const scene=new T.Scene();scene.background=new T.Color(0x9fbf86)
 const sun=new T.DirectionalLight(0xffebd1,2);sun.position.set(-3,6,4);scene.add(new T.HemisphereLight(0xfff3d5,0x9cadc5,2),sun)
 const ground=new T.Mesh(new T.PlaneGeometry(40,40),new T.MeshStandardMaterial({color:0x8fb070}));ground.rotation.x=-Math.PI/2;scene.add(ground)
 const a=friend(scene,false),camera=new T.PerspectiveCamera(34,w/h,.1,60)
 camera.position.set(...(${!!process.env.SIDE}?[-7.4,1.9,1.1]:[-4.6,2.6,5.6]));camera.lookAt(0,1.02,.75)
 let foe,walk;if(${!!process.env.FOE}){foe=new T.Group();scene.add(foe);walk=monster(foe,'moon',0);wildHealth(foe,false,999,.3)}
 fight();window.ready=()=>new Promise(r=>setTimeout(r,300)).then(()=>!!fight())
 window.sheet=style=>{
  const set=movesOf(style),weapon=set[0].weapon,relic=style===weapon?undefined:style;now+=9e3
  renderer.setSize(w*times.length,h*set.length)
  set.forEach((m,row)=>{
   let k=0;for(let s=0;s<swingTime-1e-6;s+=1/60){
    now+=1000/60;const t=now/1000
    if(foe){foe.position.set(0,walk(t,0),2.1);impact.after(foe)}
    a.animate(t,0,false,0,weapon,relic);a.root.userData.move=row;a.strike(weapon,paced(s));scene.updateMatrixWorld(true)
    if(k<times.length&&s+1/120>=times[k]){renderer.setViewport(k*w,(set.length-1-row)*h,w,h);renderer.setScissor(k*w,(set.length-1-row)*h,w,h);renderer.render(scene,camera);k++}
   }
  })
  return renderer.domElement.toDataURL('image/jpeg',.88)
 }
`,resolveDir:process.cwd(),loader:'ts'},bundle:true,format:'esm',write:false})
const out='.local-only/weapon-moves';await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}),errors=[]
const p=await browser.newPage({viewport:{width:800,height:600}});p.on('pageerror',e=>errors.push(e.message))
await p.setContent('<body style="margin:0"></body>');await p.addScriptTag({type:'module',content:outputFiles[0].text});await p.waitForFunction(()=>window.ready);await p.evaluate(()=>window.ready())
for(const style of styles.length?styles:all)await writeFile(`${out}/${style}${process.env.SIDE?'-side':''}${process.env.FOE?'-foe':''}.jpg`,Buffer.from((await p.evaluate(s=>window.sheet(s),style)).split(',')[1],'base64'))
await browser.close();if(errors.length)throw Error(errors.join('\n'))
