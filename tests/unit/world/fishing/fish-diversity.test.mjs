import test from 'node:test'
import assert from 'node:assert/strict'
import {fish,choose,canCatch,record,restore,donate,habitatSpec} from '../../../../src/world/fishing/catalog/fishing.ts'
import {fishHabitats,habitatFish,habitatFishAvailable,originalFishCount} from '../../../../src/world/fishing/catalog/fish-diversity.js'
import {waterTarget,physicalFishHabitat} from '../../../../src/world/waterpark/waters.ts'
import {basins} from '../../../../src/world/land/basins.ts'
import {settlement} from '../../../../src/world/land/settlement.ts'
import {validProfile} from '../../../../server/profile-state.js'
import {harbor} from '../../../../src/world/harbor/harbor.ts'
import {walkingGround} from '../../../../src/world/travel/journey.ts'
import {spanFor} from '../../../../src/world/land/scale.ts'

const weather=code=>({at:0,code,temp:20,humidity:60,cloud:50,wind:0})
test('162 legacy ids retained; every actual catalog habitat has seven new unique names',()=>{
 assert.equal(originalFishCount,162);assert.equal(fish.length,482)
 assert.equal(new Set(fish.map(f=>f.name)).size,482)
 assert.equal(habitatFish.length,133);assert.equal(fishHabitats.length,19)
 assert.deepEqual(fish.slice(162,295).map(f=>f.name),habitatFish.map(f=>f.name))
 assert.equal(fish.slice(0,162).some(f=>habitatSpec(f.name)),false)
 for(const h of fishHabitats){
  const list=habitatFish.filter(f=>f.region===h.region&&f.physicalHabitat===h.physicalHabitat)
  assert.equal(list.length,7)
  assert.deepEqual(list.map(x=>x.period),['day','day','day','night','night','night','rare'])
  assert.deepEqual(new Set(list.map(x=>x.motif)).size,3)
 }
})
test('every intended habitat is a real cast-target type; home lake and pond distinct',()=>{
 for(const h of fishHabitats){
  const id=h.region
  if(h.water==='pool'){
   const basin=basins.find(b=>b.id===id&&(id!=='home'||(h.physicalHabitat==='lake'?!b.shallow:b.shallow)))
   assert.ok(basin,id)
   const spot={kind:'pool',yaw:0,distance:2}
   assert.equal(physicalFishHabitat(id,basin.x,basin.z-2,spot),h.physicalHabitat)
   // Find a walkable actual aimed position round this specific basin.
   let discovered=false
   for(let j=0;j<48&&!discovered;j++){
    const a=j*Math.PI/24
    for(const offset of [1.12,1.3,1.45,1.7]){
     const x=basin.x+Math.sin(a)*basin.r*basin.stretch*offset,z=basin.z+Math.cos(a)*basin.r*offset
     if(walkingGround(id,0,x,z)===null)continue
     const q=waterTarget(id,0,x,z,a+Math.PI)
     if(q&&physicalFishHabitat(id,x,z,q)===h.physicalHabitat){discovered=true;break}
    }
   }
   assert.ok(discovered,id+' '+h.physicalHabitat+' has real cast')
  }else if(h.water==='sea'){
   const port=harbor(id,0)
   const spot=waterTarget(id,0,port.x,port.end-1.8,0)
   assert.ok(spot&&physicalFishHabitat(id,port.x,port.end-1.8,spot)==='sea',id+' sea')
  }else if(h.water==='deep'){
   const spot=waterTarget(id,0,0,0,0)
   assert.equal(physicalFishHabitat(id,0,0,spot),'deep')
  }else{
   if(id==='home'||id==='desert'){
    const [x,z,a]=id==='home'?[-66.86290939099219,-67.4825141615865,0]:[0,3.6*spanFor('desert'),Math.PI]
    assert.notEqual(walkingGround(id,0,x,z),null)
    const q=waterTarget(id,0,x,z,a)
    assert.ok(q&&physicalFishHabitat(id,x,z,q)===h.physicalHabitat,id+' actual fresh cast')
    continue
   }
   const span=spanFor(id);let discovered=false
   for(let z=-8;z<9&&!discovered;z+=.7)for(let x=-8;x<9&&!discovered;x+=.7){
    const u=x*span,v=z*span
    if(walkingGround(id,0,u,v)===null)continue
    for(const a of [0,1.57,3.14,4.71]){
     const spot=waterTarget(id,0,u,v,a)
     if(spot&&physicalFishHabitat(id,u,v,spot)===h.physicalHabitat){discovered=true;break}
    }
   }
   assert.ok(discovered,id+' '+h.physicalHabitat+' has real cast')
  }
 }
})
test('each seven-fish habitat roster is reachable only on its exact context, time, weather and rare rod',()=>{
 for(const f of habitatFish){
  const hour=f.hours[0]===0?12:f.hours[0],code=f.weather==='clear'?0:f.weather==='cloud'?3:f.weather==='rain'?61:0
  const context={habitat:f.physicalHabitat,weather:weather(code)}
  assert.ok(habitatFishAvailable(f,hour,context),f.name)
  assert.equal(habitatFishAvailable(f,hour,{...context,habitat:f.physicalHabitat==='sea'?'pond':'sea'}),false)
  assert.equal(canCatch(f.name,'comet','net'),false)
  assert.equal(canCatch(f.name,'basic',f.water),f.period!=='rare')
  const seen=new Set(Array.from({length:241},(_,i)=>choose(f.region,hour,i/241,3,'comet',f.water,context).name))
  assert.ok(seen.has(f.name),f.name+' available from actual selector')
  const wrong=new Set(Array.from({length:101},(_,i)=>choose(f.region,hour,i/101,3,'comet',f.water,{...context,habitat:f.physicalHabitat==='sea'?'pond':'sea'}).name))
  assert.equal(wrong.has(f.name),false,f.name)
 }
 const clear=habitatFish[0],rain=habitatFish[4]
 assert.equal(habitatFishAvailable(clear,8,{habitat:'river',weather:weather(61)}),false)
 assert.equal(habitatFishAvailable(rain,23,{habitat:'river',weather:weather(0)}),false)
})
test('new fish journal keys save and donate conservatively and the existing server profile validator recognizes them',()=>{
 const name=habitatFish[0].name,book={}
 record(book,name,27);record(book,name,22)
 assert.ok(donate(book,name));assert.equal(donate(book,name),false)
 assert.deepEqual(restore(JSON.stringify(book))[name],{count:1,total:2,best:27,donated:true})
 assert.ok(validProfile({version:1,role:0,home:settlement(null),fish:book,gifts:[],tool:'rod',spot:{zone:'home',seed:0,x:0,z:0,yaw:0}},0))
})