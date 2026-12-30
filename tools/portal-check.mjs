import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {join} from 'node:path'

// Use a dummy entry response. No credentials, player saves or room data
// are present when capturing the two loading screens.
export async function checkVoyage(browser,out='.'){
 const html=await readFile('dist/index.html','utf8')
 for(const [width,height] of [[390,844],[1280,720]]){
  const page=await browser.newPage({viewport:{width,height}})
  try{
   await page.route('**/*',route=>route.abort())
   await page.setContent(html)
   await page.evaluate(()=>{
    window.fetch=()=>new Promise(resolve=>{window.reply=(status,payload)=>resolve(new Response(payload,{status}))})
   })
   const send=async()=>{
    await page.locator('#pass').fill('qa')
    await page.locator('#login button[type=submit]').click()
    assert.ok(await page.locator('#voyage').isVisible())
    assert.ok(!await page.locator('#arrival').isVisible())
   }
   await send()
   await page.evaluate(()=>window.reply(401,''))
   await page.waitForSelector('#error:not(:empty)')
   assert.equal(await page.locator('#voyage').isVisible(),false)
   await send()
   await page.evaluate(()=>window.reply(200,JSON.stringify({group:'guests'})))
   await page.waitForSelector('#mode:visible')
   await page.selectOption('#mode','3')
   await page.locator('#login button[type=submit]').click()
   assert.ok(await page.isVisible('#voyage'))
   await page.screenshot({path:join(out,'screen-voyage-'+width+'.jpg')})
   await page.evaluate(()=>window.reply(200,'document.getElementById("login").hidden=true;document.getElementById("game").hidden=false'))
   await page.waitForSelector('#voyage',{state:'hidden',timeout:6000})
   assert.ok(await page.isVisible('#game'))
  }finally{await page.close()}
 }
}
export async function checkPortal(browser,out='.'){
 const {build}=await import('esbuild')
 const layout=(await readFile('web/index.html','utf8')).split('<script>')[0]+'</body></html>'
 const built=await build({stdin:{contents:`
 import * as T from 'three'
 import {retreatPanel} from './src/render/travel/retreat-panel.ts'
 import {retreatStore} from './src/render/travel/retreat-store.ts'
 import {retreatSites} from './src/world/travel/retreat-sites.ts'
 import {forgeSite} from './src/world/forge/forge-site.ts'
 import {settlement} from './src/world/land/settlement.ts'
 import {retreatState} from './src/world/travel/retreat.ts'
 import {forgeRecipe} from './src/world/forge/rare-weapons.ts'
 import {logBook} from './src/world/nature/forage.ts'
 import {ground,rise,span} from './src/world/travel/journey.ts'
 import {landscape} from './src/render/land/land.ts'
 import {friend} from './src/render/people/friends.ts'
 window.boot=(id)=>{
  const seed=17
  document.getElementById('login').hidden=true
  document.getElementById('game').hidden=false
  const scene=new T.Scene(),renderer=new T.WebGLRenderer({canvas:document.getElementById('view'),preserveDrawingBuffer:true,antialias:true})
  renderer.setSize(innerWidth,innerHeight)
  scene.background=new T.Color(id==='moon'?0x392e52:0xffce9b)
  const sun=new T.DirectionalLight(0xfff7dc,2.12);sun.position.set(-3,7,5)
  const land=new T.Group()
  land.scale.set(span,rise,span)
  scene.add(land,sun,new T.HemisphereLight(0xfffbed,0xd3fdff,1.8))
  landscape(land,id,seed)(1)
  const home=settlement(null),walk=friend(scene,false),arena=retreatSites(id,seed).arena
  const stats=retreatState(),recipe=forgeRecipe(id)
  home.wood=recipe.wood-1;home.miles=recipe.miles-1
  home.forage={flower:0,mushroom:0,picked:{},timber:logBook.map(()=>0)}
  stats.wins=recipe.wins-1;home.forage.timber[recipe.materialIndex]=recipe.timber-1
  // Simulate legitimate saved progress, one prerequisite at a time.
  window.qualify=key=>{
   if(key==='wins')stats.wins++
   if(key==='timber')home.forage.timber[recipe.materialIndex]++
   if(key==='wood')home.wood=recipe.wood+4
   if(key==='miles')home.miles=recipe.miles+50
  }
  const store=retreatStore({state:{retreats:{[id]:stats}},locked:()=>false},()=>0,{state:()=>home,save(){},adventureLoot:()=>false,relicRank:()=>1})
  let tool='sword',t=0
  const shell=retreatPanel(store,()=>0,()=>tool,{hold:type=>{tool=type},scene,player:()=>walk.root,reset(){},notice(){}})
  function step(dt){
   const n=Math.max(1,Math.ceil(dt*30))
   for(let i=0;i<n;i++){
    t+=dt/n
    shell.update(id,seed,t,Infinity)
    shell.draw(i===n-1?renderer:{getSize:v=>v.set(innerWidth,innerHeight),render(){}},t)
   }
   return {wood:home.wood,miles:home.miles,timber:home.forage.timber[recipe.materialIndex],weapon:home.relics?.[tool],visible:!!scene.getObjectByName('hollow-mark')?.visible}
  }
  window.step=step
  window.visit=key=>{
   const {x,z}=key==='forge'?forgeSite(id,seed).goal:{x:arena.x,z:arena.z+2.7}
   walk.root.position.set(x,ground(id,seed,x,z)??0,z)
   walk.root.rotation.y=Math.PI;walk.animate(1,0,false)
   shell.update(id,seed,t,Infinity)
   shell.nearby(x,z,true).run()
   step(0)
  }
 }
 `,resolveDir:process.cwd(),loader:'ts'},bundle:true,write:false,format:'iife'})
 for(const [width,height,id] of [[390,844,'moon'],[1152,720,'lava']]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  try{
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,140))})
   await page.setContent(layout)
   await page.addScriptTag({content:built.outputFiles[0].text})
   await page.evaluate(id=>window.boot(id),id)
   const shot=key=>page.screenshot({path:join(out,'screen-'+key+'-'+width+'.jpg'),quality:86})
   const step=dt=>page.evaluate(dt=>window.step(dt),dt)
   await page.evaluate(()=>window.visit('forge'))
   const make=page.locator('#retreat .make'),tier=id==='moon'?{wood:8,miles:260,timber:3}:{wood:5,miles:150,timber:2}
   for(const prerequisite of ['wins','timber','wood','miles']){
    assert.ok(await make.isDisabled(),prerequisite+' must gate the forge')
    await page.keyboard.press('Escape')
    await page.evaluate(key=>{window.qualify(key);window.visit('forge')},prerequisite)
   }
   assert.ok(await make.isEnabled())
   await page.click('#retreat .make')
   await step(.78)
   await page.keyboard.press('Escape')
   assert.deepEqual((({wood,miles,timber})=>({wood,miles,timber}))(await step(.1)),{wood:tier.wood+4,miles:tier.miles+50,timber:tier.timber})
   await page.evaluate(()=>window.visit('forge'))
   assert.ok(await make.isEnabled())
   await page.click('#retreat .make')
   await step(1.73)
   await shot('forge')
   const made=await step(1.55)
   assert.equal(made.wood,4)
   assert.equal(made.weapon,id)
   assert.equal(made.miles,50);assert.equal(made.timber,0)
   await page.click('#retreat .make')
   assert.equal((await step(.1)).wood,4)
   await page.evaluate(()=>window.visit('gate'))
   await shot('arch')
   assert.equal(await page.locator('#retreat [data-level]').count(),3)
   await page.click('#retreat [data-level="하"]')
   await step(0)
   await shot('amphitheatre')
   assert.equal(await page.locator('#retreat progress').first().getAttribute('max'),'9')
   assert.ok((await step(2.18)).visible)
   await shot('telegraph')
   await page.keyboard.press('Escape')
   assert.ok(!await page.locator('#retreat').isVisible())
   assert.deepEqual(errors,[])
  }finally{await page.close()}
 }
}
