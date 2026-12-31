import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {insects,bugSpec,bugAvailable,bugAnchor,bugAt,catchBug,donateBug,nearBug} from '../../src/world/nature/insects.ts'
import {insectCount} from '../../src/world/nature/insect-count.js'
import {validInsects} from '../../src/world/nature/forage-save.js'
import {settlement} from '../../src/world/land/settlement.ts'
import {validProfile} from '../../server/profile-state.js'
import {walkingGround} from '../../src/world/travel/journey.ts'
import {bugModel,bugGarden} from '../../src/render/wildlife/insect-model.ts'
import {joinLateAnimals} from '../../src/render/plaza/town-animals.ts'
import {insectRoomScene} from '../../src/render/plaza-gardens/insect-room.ts'

const ms=(month,hour)=>Date.UTC(2026,month-1,10,hour-9)
const weather=code=>({at:0,code,temp:20,humidity:60,cloud:0,wind:0})
function window(i){
 const b=bugSpec(i),month=b.month?.[0]??7,hour=b.hours?.[0]??12
 const ctx={region:b.region,seed:0,now:ms(month,hour),weather:weather(b.weather==='rain'?61:b.weather==='snow'?71:0)}
 for(let j=0;j<3;j++){if(bugAvailable(i,ctx))return ctx;ctx.now+=1800000}
 throw Error('no climate window for '+i)
}
test('24 stable wire ids preserve six original species; every new species has a real habitat in at least seed 0',()=>{
 assert.equal(insects.length,insectCount)
 assert.equal(new Set(insects.map(b=>b.name)).size,24)
 assert.deepEqual([...new Set(insects.slice(6).map((_,i)=>bugSpec(i+6).region))].sort(),['amazon','deep','desert','home','ice','lava','moon','sky','squirrel'])
 for(let i=6;i<24;i++){
  const c=window(i),p=bugAnchor(i,c)
  assert.ok(p,'habitat '+i)
  assert.notEqual(walkingGround(c.region,c.seed,p.x,p.z+1.6),null)
  const b=bugAt(i,3,c)
  assert.ok(Number.isFinite(b.y))
  assert.equal(bugAvailable(i,{...c,region:c.region==='home'?'moon':'home'}),false)
 }
})
test('season, nocturnal windows, snow/rain and rare deterministic periods restrict catch appearance',()=>{
 const summer=window(6),rain=window(11),snow=window(14)
 assert.ok(bugAvailable(6,summer)&&bugAvailable(11,rain)&&bugAvailable(14,snow))
 assert.equal(bugAvailable(6,{...summer,now:ms(1,12)}),false)
 assert.equal(bugAvailable(6,{...summer,now:ms(7,23)}),false)
 assert.equal(bugAvailable(11,{...rain,weather:weather(0)}),false)
 assert.equal(bugAvailable(14,{...snow,weather:weather(0)}),false)
 assert.equal(bugAvailable(14,snow),bugAvailable(14,{...snow}))
})
test('legacy 6-slot records remain valid and append-only catch/donation survive reload/profile validation',()=>{
 const home=settlement(null)
 home.insects={counts:[1,0,0,0,0,0],total:[2,0,0,0,0,0],ready:[0,0,0,0,0,0],donated:[0]}
 assert.ok(validInsects(home.insects))
 const c=window(15),p=bugAnchor(15,c)
 assert.equal(nearBug(home,p,0,c.now,c)?.i,15)
 assert.ok(catchBug(home,15,p,0,c.now,c))
 assert.equal(catchBug(home,15,p,0,c.now+1,c),false)
 assert.ok(donateBug(home,15));assert.equal(donateBug(home,15),false)
 assert.equal(home.insects.total.length,24)
 assert.deepEqual(home.insects.total.slice(0,6),[2,0,0,0,0,0])
 assert.ok(validInsects(home.insects))
 const reload=settlement(JSON.stringify(home))
 assert.deepEqual(reload.insects,home.insects)
 assert.ok(validProfile({version:1,role:0,home:reload,fish:{},gifts:[],tool:'net',spot:{zone:'home',seed:0,x:0,z:0,yaw:0}},0))
})
test('all 18 append-only rigs are original colored anatomy, shared geometry and finite distinct poses',()=>{
 const keys=new Set()
 for(let i=6;i<24;i++){
  const a=bugModel(i),b=bugModel(i),wing=a.root.getObjectByName('forewing')
  assert.equal(wing.geometry,b.root.getObjectByName('forewing').geometry)
  const old=wing.rotation.z;a.flap(.17);assert.notEqual(wing.rotation.z,old)
  const box=new T.Box3().setFromObject(a.root)
  assert.ok(!box.isEmpty()&&box.min.x<-.1&&box.max.x>.1)
  let vertices=0,sig=[]
  a.root.traverse(m=>{if(m.isMesh){const g=m.geometry; vertices+=g.attributes.position.count;assert.ok(g.attributes.position.array.every(Number.isFinite));sig.push(g.attributes.position.array.join(',')+g.attributes.color.array.join(','))}})
  assert.ok(vertices<16000)
  keys.add(sig.join('/'))
 }
 assert.equal(keys.size,18)
})
test('weather-available island bug appears in local renderer and after donated in 3D museum, not before',()=>{
 joinLateAnimals()
 const scene=new T.Scene(),home=settlement(null),draw=bugGarden(scene),c=window(15),p=bugAnchor(15,c)
 draw(home,0,c.now,c)
 const mesh=scene.getObjectByName('meadow-bug-15')
 assert.ok(mesh.visible)
 assert.ok(catchBug(home,15,p,0,c.now,c))
 draw(home,0,c.now+1,c);assert.equal(mesh.visible,false)
 const museum=insectRoomScene(()=>home.insects?.donated??[])
 museum.tick(0);const exhibit=museum.scene.getObjectByName('museum-bug-15');assert.equal(exhibit.visible,false)
 assert.ok(donateBug(home,15));museum.tick(1);assert.equal(exhibit.visible,true)
})
test('the game draws insects on every island, not only while the home island is shown',()=>{
 const line=readFileSync(new URL('../../src/main.ts',import.meta.url),'utf8').match(/angler\.building\.visible=(.*)/)
 assert.equal(line?.[1],'!sailing&&!tour.visible()')
})
