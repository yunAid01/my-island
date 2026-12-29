import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'
const out='.local-only/pond-trap-preview'
await mkdir(out,{recursive:true})
const js=await build({bundle:true,write:false,format:'iife',platform:'browser',stdin:{resolveDir:process.cwd(),loader:'ts',contents:`
import * as T from 'three'
import {pondTrapModel} from './src/render/fishing/pond-trap-view.ts'
import {emptyPondTraps,proposePondTrap,trapView,commonPond,trapInterval} from './src/world/fishing/pond-trap.ts'
const actor={world:'dkrc' as const,account:'synthetic'},site=commonPond(actor.world)
let now=Date.UTC(2026,11,29,1,30),state=emptyPondTraps(actor.world),profile={miles:200,fish:{},homeTank:[]}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,560/430,.1,50),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(560,430);renderer.setPixelRatio(1);document.getElementById('model')!.append(renderer.domElement)
scene.background=new T.Color(0xc5e7d7)
const water=new T.Mesh(new T.CircleGeometry(3.7,48),new T.MeshStandardMaterial({color:0x66bdb8,roughness:.65}));water.rotation.x=-Math.PI/2;water.position.y=-.025;scene.add(water)
const ground=new T.Mesh(new T.CylinderGeometry(4.2,4.2,.22,48),new T.MeshStandardMaterial({color:0xa9c180}));ground.position.y=-.16;scene.add(ground)
scene.add(new T.HemisphereLight(0xfff8dd,0x769ca1,2.3));const sun=new T.DirectionalLight(0xfff1c9,2.2);sun.position.set(-6,6,5);scene.add(sun)
const trap=pondTrapModel(scene);camera.position.set(3,2.5,4.4);camera.lookAt(0,.35,0)
const e=(id:string)=>document.getElementById(id)!
function show(){
 const v=trapView(state,actor,now)!,active=v.active
 e('miles').textContent=String(profile.miles);e('stock').textContent=String(v.stock);e('count').textContent=active?active.count+' / 3':'미설치'
 e('wait').textContent=active?active.filled?'가득 찼어요!':Math.ceil(active.nextIn/60000)+'분 뒤 추가 포획':'5분마다 일반 어종 1마리'
 e('list').textContent=Object.entries(profile.fish).map(([n,v]:any)=>n+' × '+v.count).join(' · ')||'아직 수거하지 않았어요'
 trap.root.visible=!!active;trap.update(2,active?.count??0);renderer.render(scene,camera)
 return {v,profile}
}
function action(op:string){
 const v=trapView(state,actor,now)!
 const c=op==='buy'?{op:'buy' as const,sequence:v.nextSequence}:op==='place'?{op:'place' as const,sequence:v.nextSequence,site:site.id}:{op:'retrieve' as const,sequence:v.nextSequence,trapId:v.active?.id??''}
 const r=proposePondTrap(state,actor,c,profile,{now,serverSeed:42,pose:{region:'home',...site.bank},personal:[]})
 if(r.ok){state=r.state;profile=r.profile as typeof profile}return {ok:r.ok,...show()}
}
e('buy').onclick=()=>action('buy');e('place').onclick=()=>action('place');e('clock').onclick=()=>{now+=2*trapInterval;show()};e('take').onclick=()=>action('retrieve')
Object.assign(window,{show,action});show()
`}})
const html='<html lang="ko"><meta charset="utf-8"><style>body{margin:0;background:#f5ead2;color:#324f49;font:16px "Malgun Gothic",sans-serif;padding:22px}h1{font-size:26px;margin:0 0 12px}.wrap{display:flex;gap:16px;align-items:stretch}#model{width:560px;height:430px;border-radius:18px;overflow:hidden;background:#c5e7d7}.panel{border:2px solid #d4c2a1;border-radius:18px;background:#fffaf0;padding:20px;width:290px}h2{font-size:22px;margin:8px 0 15px}p{line-height:1.5}.count{font-size:26px;color:#1f847c;font-weight:bold}button{border:0;background:#377e73;color:white;font-size:15px;padding:10px;border-radius:10px;margin:4px}small{display:block;font-size:12px;margin-top:12px;color:#6c6552}</style><h1>꾸익 연못 · 마법 통발 시안</h1><div class="wrap"><div id="model"></div><section class="panel"><h2>공용 연못</h2><p>보유 마일리지 <b id="miles"></b><br>미사용 통발 <b id="stock"></b>개</p><p>포획 진행 <span id="count" class="count"></span><br><span id="wait"></span></p><button id="buy">구매 (35M)</button><button id="place">설치</button><button id="clock">+10분 검수</button><button id="take">수거하기</button><p id="list"></p><small>로컬 모델 및 실제 규칙 검수 · 운영/실제 연못 미연결</small></section></div><script>'+js.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script></html>'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
 const page=await browser.newPage({viewport:{width:970,height:540}});const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',r=>r.fulfill({body:html,contentType:'text/html; charset=utf-8'}));await page.goto('http://127.0.0.1:9301')
 await page.locator('#buy').click();await page.locator('#place').click();await page.locator('#clock').click()
 assert.equal((await page.evaluate(()=>window.show())).v.active.count,2)
 await page.screenshot({path:out+'/progress.png'})
 await page.locator('#take').click();const final=await page.evaluate(()=>window.show())
 assert.equal(final.v.active,null);assert.equal(Object.values(final.profile.fish).reduce((n,v)=>n+v.count,0),2)
 await page.screenshot({path:out+'/retrieved.png'});assert.deepEqual(errors,[])
 console.log('PASS actual fictional model + purchase + place + progress + retrieve harness')
}finally{await browser.close()}