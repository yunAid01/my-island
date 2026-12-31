// The hill's courts as stills, played by the game's own code and characters:
// node tools/court-studio.mjs tennis|hoops|futsal [out.jpg] [wide|phone]
import {build} from 'esbuild'
import {mkdir} from 'node:fs/promises'
import {dirname} from 'node:path'
import {chromium} from 'playwright'
const sport=process.argv[2]??'tennis',out=process.argv[3]??`.local-only/court-${sport}.jpg`,phone=process.argv[4]==='phone'
const size=phone?{width:390,height:780}:{width:960,height:540}
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {friend} from './src/render/people/friends.ts'
 import {dressPlayer} from './src/render/player-clothes/runtime.ts'
 import {sportsCourts} from './src/render/sports/index.ts'
 import {courts,onMap,local} from './src/world/sports/courts.ts'
 import {highlandLevel as y} from './src/world/homestead/highland.ts'
 import {rise,span} from './src/world/harbor/harbor.ts'
 const sport=${JSON.stringify(sport)},c=courts[sport]
 const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),lens=new T.PerspectiveCamera(${phone?52:40},${size.width}/${size.height},.1,200)
 renderer.setSize(${size.width},${size.height});renderer.shadowMap.enabled=true;document.body.append(renderer.domElement)
 scene.background=new T.Color(0xa9d8ea);scene.fog=new T.Fog(0xa9d8ea,60,150)
 const lawn=new T.Mesh(new T.CircleGeometry(140,60),new T.MeshStandardMaterial({color:0x86b85c}));lawn.rotation.x=-Math.PI/2;lawn.position.set(112,y,-105);lawn.receiveShadow=true;scene.add(lawn)
 const sun=new T.DirectionalLight(0xffecd6,2.3);sun.position.set(c.x+14,y+30,c.z+16);sun.target.position.set(c.x,y,c.z);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16});sun.shadow.normalBias=.03;scene.add(sun,sun.target,new T.HemisphereLight(0xfff4e1,0xb8c09a,2.1))
 const home=new T.Group();home.scale.set(span,rise,span);scene.add(home)
 const me=friend(scene,false);dressPlayer(me.root,undefined)
 let now=1e6,t=0,heading=0;const said=[]
 const town=sportsCourts({home,scene,live:null,me:()=>0,actors:()=>[me],now:()=>now,notice:s=>said.push([Math.round(t*10)/10,s])})
 while(town.build());
 const start=onMap(c,-5,0);me.root.position.set(start.x,y,start.z)
 const act=()=>town.nearby(me.root.position.x,me.root.position.z,()=>{})
 window.step=(dt,x=0,z=0)=>{
  // The game's own camera, taken anew every frame as the game does.
  lens.position.set(me.root.position.x,y+7,me.root.position.z+9);lens.lookAt(me.root.position.x,y+1,me.root.position.z)
  now+=dt*1000;t+=dt;const p=town.steer(x,z),l=Math.hypot(p.x,p.z),at=me.root.position
  if(l>.01){at.x+=p.x*5.6*dt;at.z+=p.z*5.6*dt;me.root.rotation.y=Math.atan2(p.x,p.z)}
  me.animate(t,l>.01?1:0,false,l*5.6*dt);town.carry({players:[me],active:0,free:true,t});town.frame(lens)
 }
 window.press=()=>act()?.run()
 window.key=(type)=>window.dispatchEvent(new KeyboardEvent(type,{code:'KeyF'}))
 window.shot=(view)=>{
  town.tick(me.root.position)
  if(view){lens.position.set(c.x+view[0],y+view[1],c.z+view[2]);lens.lookAt(c.x+view[3],y+view[4],c.z+view[5])}
    renderer.render(scene,lens);return renderer.domElement.toDataURL('image/jpeg',.9)
 }
 window.info=()=>{const p=local(c,me.root.position),b=scene.getObjectByName('court-ball-'+sport)
  return {t,p,ball:b&&local(c,b.position),h:b&&b.position.y-y,said,calls:renderer.info.render.calls,tris:renderer.info.render.triangles,label:act()?.label,board:document.getElementById('courtBoard')?.textContent}}
`,resolveDir:process.cwd(),loader:'ts'},bundle:true,format:'iife',write:false,loader:{'.png':'dataurl','.webp':'dataurl','.jpg':'dataurl','.woff2':'dataurl','.mp3':'dataurl'}})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']})
await mkdir(dirname(out),{recursive:true})
try{
 const page=await browser.newPage({viewport:size})
 page.on('pageerror',e=>{console.error(e.message);process.exitCode=1})
 await page.setContent('<style>body{margin:0}</style><div id="game" style="position:fixed;inset:0"></div><button id="use" hidden></button>')
 await page.addScriptTag({content:outputFiles[0].text})
 const frames=await page.evaluate(async([sport,phone])=>{
  const list=[],run=(s,x=0,z=0)=>{for(let i=0;i<s*60;i++)window.step(1/60,x,z)},snap=v=>list.push(window.shot(v))
  run(.2);snap(sport==='futsal'?[-4.2,1.9,1.6,-7.8,1,0]:[13,11,19,0,0,0]);snap([-4,3,16,0,1,4])
  window.press();run(1)
  // Follow the ball and swing, or carry it to the goal and shoot.
  let next=1.6
  for(let i=0;i<60*24&&list.length<8;i++){
   const {p,ball,label}=window.info();let x=0,z=0
   if(sport==='tennis'){
    // Seen from behind the west side: right is +v, up is +u.
    const side=-1,wantV=ball.v+.5,wantU=Math.max(-8.6,Math.min(-4.5,ball.u<0?ball.u-.3:-7))
    z=side*Math.max(-1,Math.min(1,(wantU-p.u)*2));x=-side*Math.max(-1,Math.min(1,(wantV-p.v)*2))
    if(label==='서브'){if(i%40===0)window.press()}else if(ball.u<-1&&Math.hypot(ball.u-p.u,ball.v-p.v)<1.5&&i%24===0)window.press()
   }else{
    const has=label.startsWith('꾹'),goal=sport==='hoops'?7.8:9.9,to=has?{u:goal-3.2,v:.8}:ball,u=to.u-p.u,v=to.v-p.v,l=Math.hypot(u,v)
    if(has&&l<.4&&!window.held){window.held=0.001;window.key('keydown');window.press()}
    if(l>.25&&!window.held){const du=u/l,dv=v/l;if(phone){z=-du;x=dv}else{x=du;z=dv}}
    if(window.held){window.held+=1/60;if(window.held>.58){window.key('keyup');window.held=0}}
   }
   window.step(1/60,x,z);if(i/60>next){snap();next+=window.held?.3:1.3}
  }
  return list
 },[sport,phone])
 console.log(JSON.stringify(await page.evaluate(()=>window.info())))
 const sheet=await browser.newPage({viewport:{width:phone?1560:1920,height:1080}})
 await sheet.setContent('<style>body{margin:0;display:grid;grid-template-columns:repeat('+(phone?4:2)+',1fr)}img{width:100%;display:block}</style>'+frames.map(f=>`<img src="${f}">`).join(''))
 await sheet.screenshot({path:out,type:'jpeg',quality:85,fullPage:true})
}finally{await browser.close()}
