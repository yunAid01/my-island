// Player characters side by side, drawn with the game's own rig.
import {build} from 'esbuild'
import {mkdir,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright'
const out=process.argv[2]??'.local-only/look-sheet.png',names=(process.argv[3]??'default,seoyeon,beomjin,taeyoung,hyoseon,hyerin').split(',')
const wearing=+(process.argv[4]??0)
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {friend} from './src/render/people/friends.ts'
 import {applyAvatar} from './src/render/people/player-avatar.ts'
 import {drawnReady} from './src/render/avatar/arrive.ts'
 import {dressPlayer} from './src/render/player-clothes.ts'
 window.shot=async(names,wearing)=>{
  await drawnReady
  const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),w=260*names.length
  renderer.setSize(w,400);renderer.shadowMap.enabled=true;renderer.toneMapping=T.ACESFilmicToneMapping
  document.body.append(renderer.domElement)
  scene.background=new T.Color(0x67875a)
  const sun=new T.DirectionalLight(0xffecd6,1.5);sun.position.set(3,6,4);scene.add(sun,new T.HemisphereLight(0xfff4e1,0x9a93a8,1.3))
  names.forEach((name,i)=>{
   const f=friend(scene,name==='park-host');f.root.position.x=(i-(names.length-1)/2)*2.05
   f.root.rotation.y=.35
   applyAvatar(f.root,name==='default'||name==='park-host'?undefined:name);dressPlayer(f.root,wearing||undefined);f.animate(1,0,false,0)
  })
  const wide=1.025*names.length,high=wide*400/w,camera=new T.OrthographicCamera(-wide,wide,high,-high,.1,40)
  camera.position.set(0,5.2,9);camera.lookAt(0,1.05,0);renderer.render(scene,camera)
 }
`,resolveDir:process.cwd(),loader:'ts'},bundle:true,format:'esm',write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']})
await mkdir('.local-only',{recursive:true})
try{
 const page=await browser.newPage({viewport:{width:260*names.length,height:400}})
 page.on('pageerror',e=>{console.error(e.message);process.exitCode=1})
 page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
 await page.setContent('<style>body{margin:0}</style>')
 await page.addScriptTag({content:outputFiles[0].text,type:'module'})
 await page.waitForFunction(()=>!!window.shot)
 await page.evaluate(([n,w])=>window.shot(n,w),[names,wearing])
 await page.screenshot({path:out})
}finally{await browser.close()}
