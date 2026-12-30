import test from 'node:test'
import assert from 'node:assert/strict'
import {BoxGeometry,Color,Fog,InstancedMesh,MeshBasicMaterial,Scene,Vector2,Vector3} from 'three'
import {hollowRules} from '../../src/world/monsters/hollow.ts'
import {hollow} from '../../src/render/monsters/hollow.ts'
import {ids} from '../../src/world/land/terrain.ts'
import {ground} from '../../src/world/travel/journey.ts'

test('combat samples exact weapon contact once, a tell can be evaded and a counter receives bonus damage',()=>{
 const game=hollowRules('sky','sword')
 assert.equal(game.attack(),true)
 assert.equal(game.attack(),false)
 game.advance(.119)
 assert.equal(game.status().foe,6)
 game.advance(.121)
 assert.equal(game.status().foe,4)
 game.advance(1.7)
 assert.match(game.status().tip,/회피/)
 assert.ok(game.dodge())
 assert.equal(game.dodge(),false)
 game.advance(2.25)
 assert.equal(game.status().hp,6)
 assert.ok(game.attack())
 game.advance(2.51)
 assert.equal(game.status().foe,1)
})

test('time jumps do not drop incoming blows and a finished round cannot be resurrected',()=>{
 const game=hollowRules('moon','spear')
 game.advance(100)
 assert.equal(game.status().result,'lose')
 assert.equal(game.status().hp,0)
 assert.equal(game.attack(),false)
 assert.equal(game.dodge(),false)
 game.advance(105)
 assert.equal(game.status().result,'lose')
 assert.throws(()=>hollowRules('home','sword'))
 assert.throws(()=>hollowRules('moon','axe'))
})

test('on every island sword and spear can clear three waves through timed attacks and dodges',()=>{
 for(const id of ids.slice(1))for(const tool of ['sword','spear']){
  const game=hollowRules(id,tool),seen=new Set()
  for(let i=0;i<1200;i++){
   game.advance(i*.05)
   const s=game.status()
   seen.add(s.name)
   if(s.result!=='play')break
   if(game.sample().until<.38)game.dodge()
   else game.attack()
  }
  const final=game.status()
  assert.equal(final.result,'win',id+tool)
  assert.equal(seen.size,3)
  assert.equal(final.wave,3)
  assert.equal(final.foe,0)
  assert.equal(game.attack(),false)
 }
})

test('all eight theatres compose both fighters inside the mobile play area and release their own terrain',()=>{
 const sizes=new Vector2(390,844),themes=new Set()
 for(const [i,id] of ids.slice(1).entries()){
  const battle=hollow(id,i%2,i%2?'spear':'sword')
  let draws=0,released=0
  const renderer={getSize:v=>v.copy(sizes),render(scene,camera){
   draws++
   scene.updateMatrixWorld(true)
   camera.updateMatrixWorld(true)
   const arena=scene.getObjectByName('hollow-stage')
   if(draws===1)arena.geometry.addEventListener('dispose',()=>released++)
   themes.add(arena.geometry.getAttribute('position').count)
   for(const name of ['portrait-head','torso']){
    let model
    scene.traverseVisible(o=>{if(o.name===name&&!model)model=o})
    assert.ok(model.getWorldScale(new Vector3()).x>.09,id+name+' should have a visible silhouette')
    const p=model.getWorldPosition(new Vector3()).project(camera)
    assert.ok(Math.abs(p.x)<.9&&Math.abs(p.y)<.48,id+name)
   }
  }}
  sizes.set(390,844);battle.draw(renderer,8)
  battle.attack()
  sizes.set(1280,800);battle.draw(renderer,8.255)
  battle.dispose();battle.dispose()
  battle.draw(renderer,9)
  assert.equal(draws,2)
  assert.equal(released,1)
 }
 assert.ok(themes.size>=6)
})

test('a field battle frames its island location and leaves the map and its resources intact on exit',()=>{
 const scene=new Scene(),sky=new Color(0xe0bdec),fog=new Fog(0xeadcf5,16,54)
 scene.background=sky
 scene.fog=fog
 const fence=new InstancedMesh(new BoxGeometry(7,.9,.2),new MeshBasicMaterial(),1)
 const site={scene,x:31,y:4,z:-24}
 fence.position.set(site.x,site.y+.45,site.z-1.6)
 scene.add(fence)
 let draws=0,released=0
 fence.addEventListener('dispose',()=>released++)
 const renderer={getSize:v=>v.set(draws?390:1280,draws?844:800),render(world,camera){
  draws++
  assert.ok(world===scene,'battle must render the same island scene')
  assert.equal(world.getObjectByName('hollow-stage'),undefined)
  assert.equal(world.background,sky)
  assert.equal(world.fog,fog)
  world.updateMatrixWorld(true)
  camera.updateMatrixWorld(true)
  for(const name of ['portrait-head','hollow-guard']){
   const p=world.getObjectByName(name).getWorldPosition(new Vector3())
   assert.ok(Math.abs(p.x-site.x)<2&&Math.abs(p.z-site.z)<.55)
   p.project(camera)
   assert.ok(Math.abs(p.x)<.9&&Math.abs(p.y)<.48&&Math.abs(p.z)<1,name)
  }
  const backdrop=fence.getWorldPosition(new Vector3()).project(camera)
  assert.ok(Math.abs(backdrop.x)<.01&&Math.abs(backdrop.y)<.7)
 }}
 const battle=hollow('sky',0,'sword',site)
 battle.draw(renderer,1)
 battle.attack()
 battle.draw(renderer,1.2)
 battle.dispose();battle.dispose()
 battle.draw(renderer,1.3)
 assert.equal(draws,2)
 assert.equal(scene.children.length,1)
 assert.equal(scene.children[0],fence)
 assert.equal(released,0)
})

test('fighters and the warning ring follow the ground across a sloped ice field',()=>{
 const scene=new Scene(),x=22,z=50,seed=0,y=ground('ice',seed,x,z)
 const battle=hollow('ice',1,'spear',{scene,x,y,z,seed})
 const renderer={getSize:v=>v.set(1000,700),render(world){
  world.updateMatrixWorld(true)
  const hero=world.getObjectByName('portrait-body').parent
  for(const root of [hero,world.getObjectByName('hollow-guard')]){
   const p=root.getWorldPosition(new Vector3())
   assert.ok(Math.abs(p.y-ground('ice',seed,p.x,p.z))<.001,'fighter feet on current slope')
  }
  const circle=world.getObjectByName('hollow-limit')
  assert.ok(circle.visible)
  const p=circle.getWorldPosition(new Vector3())
  const gap=p.y-ground('ice',seed,p.x,p.z)
  assert.ok(gap>0&&gap<.15)
 }}
 battle.draw({...renderer,render(){}},0)
 battle.draw(renderer,1.52)
 battle.dispose()
})

test('field battles keep the selected avatar under the island outfit and release the temporary portrait',()=>{
 const scene=new Scene()
 const battle=hollow('ice',1,'spear',{scene,x:0,y:0,z:0,avatar:'hyoseon'})
 const hero=scene.getObjectByName('portrait-body').parent
 let released=0
 const renderer={getSize:v=>v.set(390,844),render(){
  const head=hero.getObjectByName('play-hyoseon')
  assert.ok(head?.visible)
  assert.equal(hero.getObjectByName('face').visible,false)
  assert.equal(hero.getObjectByName('travel-hat').visible,true)
  assert.equal(hero.getObjectByName('play-shirt-hyoseon').visible,false)
  for(const part of ['neighbor-face','neighbor-hair'])head.getObjectByName(part).geometry.addEventListener('dispose',()=>released++)
 }}
 battle.draw(renderer,1)
 battle.dispose()
 assert.equal(released,2)
 assert.equal(scene.children.length,0)
})

test('field portal opens a walkable duel with a tracking camera on the island scene',()=>{
 const scene=new Scene()
 const b=hollow('moon',0,'spear',{scene,x:2,y:1,z:-6,seed:4,roam:true,wearing:2})
 let x0
 const renderer={getSize:v=>v.set(390,844),render(world,camera){
  assert.equal(world,scene)
  scene.updateMatrixWorld(true)
  camera.updateMatrixWorld(true)
  x0??=camera.position.x
  const head=scene.getObjectByName('portrait-head').getWorldPosition(new Vector3()).project(camera)
  assert.ok(Math.abs(head.x)<.8&&Math.abs(head.y)<.6)
  assert.ok(scene.getObjectByName('duel-stands'))
  if(b.locations().hero.x>9)assert.ok(camera.position.x-x0>4)
 }}
 b.draw(renderer,10);b.move(1,0);b.draw(renderer,11.75)
 assert.ok(b.locations().hero.x<1.1)
 for(let i=1;i<=50;i++)b.draw(renderer,11.75+i/30)
 assert.ok(b.locations().hero.x>9)
 b.dispose();assert.equal(scene.children.length,0)
})
