// Everybody on every seat a home can hold, in one picture each of front and side.
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
const out=process.argv[2]??'.local-only/room-seats';await mkdir(out,{recursive:true})
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {furnitureModel} from './src/render/furniture/furniture.ts'
 import {islandSets} from './src/render/furniture-sets/index.ts'
 import {animateAppliance} from './src/render/homes/appliances.ts'
 import {friend} from './src/render/people/friends.ts'
 import {seatsOf} from './src/world/homes/room-seats.ts'
 import {furnishings} from './src/world/furniture/furniture.ts'
 import {themedSeat} from './src/render/room/indoor-play.ts'
 import {sitPose,sitRig,sleepPose} from './src/render/room/sit-pose.ts'
 import {yardProp} from './src/render/homes/yard-props.ts'
 import {looseSeats} from './src/world/build/lay.ts'
 window.ready=islandSets.then(()=>{
 const scene=new T.Scene();scene.background=new T.Color(0xf3e6cf)
 scene.add(new T.HemisphereLight(0xffffff,0xb89a78,2.2));const sun=new T.DirectionalLight(0xfff2dd,2);sun.position.set(3,8,6);scene.add(sun)
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(innerWidth,innerHeight);document.body.append(renderer.domElement)
 const all=furnishings.map((_,index)=>index).filter(i=>seatsOf({index:i,x:0,z:0,turn:0},i,themedSeat).length),wide=6,step=4.6
 let n=0
 const cell=()=>{const x=(n%wide-(wide-1)/2)*step,z=(Math.floor(n/wide)-2)*step;n++;return {x,z}}
 function person(s,k,pose){const a=friend(scene,!!(k%2));a.root.position.set(s.x,s.y,s.z);a.root.rotation.y=s.yaw;for(let i=0;i<30;i++){a.animate(pose==='sleep'?0:2+i*.05,0,false,0);const rig=sitRig(a.root);if(pose==='sleep')sleepPose(rig,1,2);else sitPose(rig,pose,1,2+i*.05,2+i*.05,s.index===7,s.lean)}}
 for(const index of all){const at=cell(),g=new T.Group();g.position.set(at.x,0,at.z);scene.add(g);const m=furnitureModel(g,index);for(let i=0;i<20;i++)animateAppliance(m,index,true,2+i*.05,.05)
  seatsOf({index,...at,turn:0},index,themedSeat).forEach((s,k)=>person(s,k,s.pose))}
 const at=cell(),bench=yardProp('bench');bench.position.set(at.x,0,at.z);scene.add(bench)
 looseSeats('bench',at.x,0,at.z,0).forEach((s,k)=>{const a=friend(scene,!!k);a.root.position.set(s.x,s.y,s.z);a.animate(2,0,false,0);a.restPose(2);a.root.rotation.set(0,s.yaw,k?-.09:.09,'YXZ')})
 const names=all.map(i=>i+' '+furnishings[i].name)
 window.shoot=view=>{const c=new T.OrthographicCamera(-14.5,14.5,14.5*innerHeight/innerWidth,-14.5*innerHeight/innerWidth,.1,200)
  if(view==='front')c.position.set(0,34,40);else c.position.set(40,30,14);c.lookAt(0,0,1);renderer.render(scene,c)}
 return names})
`,resolveDir:process.cwd(),loader:'ts'},bundle:true,write:false,format:'iife',loader:{'.png':'dataurl','.webp':'dataurl'}})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1700,height:1300}});page.on('pageerror',e=>console.log(e.message))
 await page.setContent('<body style="margin:0;overflow:hidden"></body>');await page.addScriptTag({content:outputFiles[0].text})
 console.log(await page.evaluate(()=>window.ready))
 for(const v of ['front','side']){await page.evaluate(v=>window.shoot(v),v);await page.screenshot({path:out+'/'+v+'.png'})}
}finally{await browser.close()}
