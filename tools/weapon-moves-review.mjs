// MOVIE=1 also writes one film of all ten weapons fighting side by side, at full and then at half speed.
// Every weapon's own set of strokes, drawn by the real figure and the real fight stage as one string of quick
// presses. A sheet per weapon goes to .local-only/weapon-moves/: a row per stroke, time running to the right.
// node tools/weapon-moves-review.mjs [style ...]      FOE=1 puts a monster in front, SIDE=1 looks from the side
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {rarePlans} from '../src/world/forge/rare-weapons.ts'
const styles=process.argv.slice(2),all=['sword','spear','lava','amazon','desert','moon','sky','ice','deep','squirrel']
const cell=[230,215],times=[.03,.07,.12,.16,.21,.26,.31,.36,.42]
const names={sword:'별빛 검',spear:'파도 창',...Object.fromEntries(Object.entries(rarePlans).map(([k,v])=>[k,v.name]))}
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
 // Every weapon in its own field of the picture, each striking its own monster through its whole set.
 const names=${JSON.stringify(names)};let cast
 const film=document.createElement('canvas'),pen=film.getContext('2d'),fw=380,fh=330;film.width=fw*5;film.height=fh*2
 window.film=clock=>{
  cast??=Object.keys(names).map((style,i)=>{const set=movesOf(style),actor=friend(scene,i%2===1),m=new T.Group();scene.add(m);const x=100+i*14;actor.root.position.set(x,0,0);return {style,set,actor,m,x,walk:monster(m,['moon','lava','ice','desert','sky'][i%5],0),health:wildHealth(m,false,999,.3)}})
  now=8e6+clock*1000;const t=now/1000;renderer.setSize(fw,fh);renderer.setViewport(0,0,fw,fh);renderer.setScissor(0,0,fw,fh);ground.position.x=160;ground.scale.x=8;camera.aspect=fw/fh;camera.updateProjectionMatrix()
  cast.forEach(({style,set,actor,m,x,walk},i)=>{
   const k=Math.floor(clock/swingTime),s=clock-k*swingTime,weapon=set[0].weapon,relic=style===weapon?undefined:style,row=k%set.length
   m.position.set(x,walk(t,0),2.1);impact.after(m);actor.animate(t,0,false,0,weapon,relic);actor.root.userData.move=row;if(clock>=0)actor.strike(weapon,paced(s))
   scene.updateMatrixWorld(true);camera.position.set(x-4.5,2.6,5.6);camera.lookAt(x,1.02,.95);sun.position.set(x-3,6,4);sun.target.position.set(x,0,0);sun.target.updateMatrixWorld()
   renderer.render(scene,camera);const cx=i%5*fw,cy=(i/5|0)*fh;pen.drawImage(renderer.domElement,cx,cy)
   pen.font='800 21px KK';pen.lineWidth=5;pen.strokeStyle='#4a3527';pen.fillStyle='#fffbea';pen.lineJoin='round'
   for(const [text,y] of [[names[style],30],[set[row].name,fh-16]]){pen.strokeText(text,cx+14,cy+y);pen.fillText(text,cx+14,cy+y)}
  })
  return film.toDataURL('image/jpeg',.9)
 }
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
for(const style of process.env.MOVIE?[]:styles.length?styles:all)await writeFile(`${out}/${style}${process.env.SIDE?'-side':''}${process.env.FOE?'-foe':''}.jpg`,Buffer.from((await p.evaluate(s=>window.sheet(s),style)).split(',')[1],'base64'))
if(process.env.MOVIE){
 if(process.env.FONT){const font=(await readFile(process.env.FONT)).toString('base64');await p.evaluate(async f=>{const face=new FontFace('KK','url(data:font/woff2;base64,'+f+')');document.fonts.add(await face.load())},font)}
 // One round at full speed, then one at half speed, as numbered pictures for ffmpeg at 60 a second.
 await mkdir(out+'/film',{recursive:true});let n=0;const round=5*.44,times=[];for(let t=0;t<round;t+=1/60)times.push(t);for(let t=round;t<round*2;t+=1/120)times.push(t)
 for(const t of times)await writeFile(`${out}/film/${String(n++).padStart(4,'0')}.jpg`,Buffer.from((await p.evaluate(t=>window.film(t),t)).split(',')[1],'base64'))
}
await browser.close();if(errors.length)throw Error(errors.join('\n'))
