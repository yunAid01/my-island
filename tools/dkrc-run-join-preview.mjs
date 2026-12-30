import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'
const out=process.env.CHECK_DIR??'.local-only/dkrc-run-join';await mkdir(out,{recursive:true})
// Actual player + NPC models, synthetic local stage only, no gameplay wiring.
const js=await build({bundle:true,write:false,format:'iife',platform:'browser',stdin:{resolveDir:process.cwd(),loader:'ts',contents:`
import * as T from 'three'
import {selectGuestStorage} from './src/render/online/island-storage.ts'
import {friend} from './src/render/people/friends.ts'
import {newcomers} from './src/render/residents/club/newcomers.ts'
import {clubAt,clubStay} from './src/world/residents/club/days.ts'
import {groupRunTiming} from './src/world/residents/club/group-run.ts'
import {runJoinPilot} from './src/world/residents/club/run-join-pilot.ts'
import {playerRunFlagPilot} from './src/render/residents/club/player-run-flag-pilot.ts'
import {dkrcMonoTexture} from './src/render/plaza/dkrc-mono-texture.ts'
selectGuestStorage(-1)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,innerWidth/innerHeight,.1,100),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(innerWidth,innerHeight);document.body.prepend(renderer.domElement);scene.background=new T.Color(0xb9dde2)
const sun=new T.DirectionalLight(0xffedcf,2);sun.position.set(-30,50,-50);scene.add(sun,new T.HemisphereLight(0xe3faff,0x7b694c,1.5))
const grass=new T.Mesh(new T.PlaneGeometry(100,100),new T.MeshStandardMaterial({color:0xa5c478}));grass.rotation.x=-Math.PI/2;grass.position.set(-10,6.9,-110);scene.add(grass)
const time=groupRunTiming(clubStay*3)!.run+12,last=clubAt('taeyoung',time),lead=clubAt('beomjin',time),actor=friend(scene,false),team=newcomers(scene,()=>{},()=>{}),session=runJoinPilot(),button=document.querySelector('button')!
const frame={seconds:time,x:last.x-3.8*Math.sin(last.yaw),z:last.z-3.8*Math.cos(last.yaw),home:true,solo:true,busy:false,emptyHand:true,movingAway:false}
// Opt-in proof of the broadened join affordance alongside the LEADER.
// The runtime chooses exactly one available position; no teleport on join.
if(new URLSearchParams(location.search).has('nearLeader')){
 for(const side of [1,-1]){
  const x=lead.x+side*2.5*Math.cos(lead.yaw),z=lead.z-side*2.5*Math.sin(lead.yaw)
  if(session.label({...frame,x,z})){frame.x=x;frame.z=z;break}
 }
}
actor.root.position.set(frame.x,6.9,frame.z);actor.root.rotation.y=last.yaw
function render(offset=0){
 frame.seconds=time+offset
 const on=session.update(frame)
 actor.animate(time+offset,1,false,1);const showing=playerRunFlagPilot(actor.root,time+offset,on)
 team.tick(actor.root.position,true,time+offset)
 const alongside=new URLSearchParams(location.search).has('nearLeader'),s=Math.sin(lead.yaw),c=Math.cos(lead.yaw),wide=innerWidth<innerHeight?2.65:1.15,cx=(lead.x+last.x)/2,cz=(lead.z+last.z)/2
 camera.position.set(cx+(alongside?-c*13:s*12-c*9)*wide,6.9+4.6*wide,cz+(alongside?s*13:c*12+s*9)*wide);camera.lookAt(cx,8,cz);renderer.render(scene,camera)
 button.textContent=session.label(frame)??''
 const flag=actor.root.getObjectByName('dkrc-player-blue-flag'),socket=actor.root.getObjectByName('held-tool')!,leader=scene.getObjectByName('club-beomjin')?.getObjectByName('dkrc-running-cloth') as T.Mesh|undefined
 return {joined:on,showing,toolHidden:!socket.visible,gripError:flag?.getWorldPosition(new T.Vector3()).distanceTo(socket.getWorldPosition(new T.Vector3())),pos:actor.root.position.toArray(),mono:leader?.material.map===dkrcMonoTexture(),blueLogo:flag?.getObjectByName('dkrc-blue-cloth')?.material.map===dkrcMonoTexture(),tip:flag?.getObjectByName('dkrc-blue-cloth')?.geometry.getAttribute('position').getZ(0)}
}
button.onclick=()=>{if(session.update(frame))session.leave();else session.join(frame);render()}
Object.assign(window,{render,cancel:()=>{frame.movingAway=true;return render()},ready:()=>!!dkrcMonoTexture()?.image?.complete});render()
`}})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox']})
try{for(const [name,width,height] of [['pc',1100,720],['mobile',390,844]]){
 const p=await browser.newPage({viewport:{width,height}}),errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({contentType:'text/html',body:'<body style="margin:0"><button style="position:absolute;bottom:40px;left:50%;transform:translateX(-50%);padding:12px;white-space:nowrap">...</button><script>'+js.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script></body>'}):r.abort())
 await p.goto('http://127.0.0.1:9318/?hillHamlet=4'+(process.env.JOIN_NEAR_LEADER?'&nearLeader=1':''));await p.waitForFunction(()=>window.ready());const before=await p.evaluate(()=>window.render());assert.equal(before.joined,false);await p.screenshot({path:out+'/nearby-prompt-'+name+'.png'})
 await p.getByRole('button',{name:'DKRC 러닝 합류하기'}).click();const after=await p.evaluate(()=>window.render())
 assert.ok(after.joined&&after.showing&&after.toolHidden&&after.gripError<1e-8&&after.mono&&after.blueLogo);assert.deepEqual(after.pos,before.pos)
 await p.screenshot({path:out+'/join-'+name+'.png'})
 const moving=await p.evaluate(()=>window.render(.18));assert.ok(moving.showing&&moving.tip!==after.tip);await p.screenshot({path:out+'/flutter-join-'+name+'.png'})
 await p.getByRole('button',{name:'러닝 그만하기'}).click();assert.equal((await p.evaluate(()=>window.render())).showing,false)
 await p.getByRole('button',{name:'DKRC 러닝 합류하기'}).click();assert.equal((await p.evaluate(()=>window.cancel())).showing,false)
 assert.deepEqual(errors,[]);console.log(name,after);await p.close()
}}finally{await browser.close()}
