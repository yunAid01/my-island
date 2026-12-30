import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
// Real lazy resident controller; synthetic trusted roster only, no game/API.
const js=await build({bundle:true,write:false,format:'iife',platform:'browser',stdin:{resolveDir:process.cwd(),loader:'ts',contents:`
import * as T from 'three'
import {newcomers} from './src/render/residents/club/newcomers.ts'
import {clubAt} from './src/world/residents/club/days.ts'
import {selectGuestStorage} from './src/render/online/island-storage.ts'
import {validatedWorldRoster} from './src/world/residents/club/world-roster.ts'
selectGuestStorage(-1)
const scene=new T.Scene(),actors=newcomers(scene,()=>{},()=>{}),ids=['jiwon','yejin','taeyoung','beomjin','seoyeon'],time=80
function update(activeRoles:number[],id:'taeyoung'|'seoyeon'){
 const roster=validatedWorldRoster({worldId:'dkrc',capacity:5,members:ids.map((accountId,role)=>({accountId,role})),activeRoles})!
 actors.setWorldRoster(roster)
 const at=clubAt(id,time);actors.tick(new T.Vector3(at.x,6.9,at.z),true,time)
 const found=scene.getObjectsByProperty('name','club-'+id),count=found.length,one=found[0]
 return {count,visible:!!one?.visible,uuid:one?.uuid,finder:actors.finder(()=>{},()=>{}).map(e=>e.textContent)}
}
Object.assign(window,{update})
`}})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']})
try{
 const p=await browser.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({contentType:'text/html',body:'<body><script>'+js.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script></body>'}):r.abort())
 await p.goto('http://127.0.0.1:9415/?hillHamlet=4')
 for(const [id,role,label] of [['taeyoung',2,'태영'],['seoyeon',4,'서연']]){
  const offline=await p.evaluate(id=>window.update([],id),id);assert.ok(offline.visible);assert.equal(offline.count,1)
  const active=await p.evaluate(([role,id])=>window.update([role],id),[role,id]);assert.equal(active.visible,false);assert.equal(active.count,1);assert.equal(active.uuid,offline.uuid);assert.ok(!active.finder.some(line=>line.includes(label)))
  const again=await p.evaluate(id=>window.update([],id),id);assert.ok(again.visible);assert.equal(again.uuid,offline.uuid);assert.equal(again.count,1)
 }
 assert.deepEqual(errors,[]);console.log('PASS actual resident controller: trusted role 2 and role 4 hide their own original model/finder, restore same UUID without duplicate')
}finally{await browser.close()}
