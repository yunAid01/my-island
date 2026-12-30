import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {species,gardenAction,gardenView,gardenCapacity,growthStage} from '../../../src/world/construction/garden.ts'
import {command,target} from '../../../src/world/construction/project.ts'
import {cost,materials} from '../../../src/world/construction/catalog.ts'
import {botanicalPlant} from '../../../src/render/construction-prototype/botany.ts'
const make=()=>({worldId:'a',members:['a','b','c'],revision:0,inventory:[],specimens:[],collected:[]})
const board=()=>({worldId:'a',revision:0,members:['a','b','c'],wallets:{a:cost(1000,1000,1000,1000),b:cost(),c:cost()},reserved:[],history:[]})
const apply=(s,b,action,actor='a',now=0)=>{
 if(action.type==='collect'&&!(s.discovered?.[actor]??[]).includes(action.species)){
  const d=gardenAction(s,b,{worldId:'a',actor,revision:s.revision,now},{...action,type:'discover'});if(!d)return null;s=d
 }
 return gardenAction(s,b,{worldId:'a',actor,revision:s.revision,now},action)
}
function fund(b,kind){
 const apply=(cmd,actor='a',now=0)=>{const n=command(b,{worldId:'a',actor,revision:b.revision,now},cmd);assert.ok(n);b=n}
 apply({type:'propose',id:kind,kind,site:kind});apply({type:'vote',vote:'yes'},'b');const need=target(b,kind)
 for(const material of materials)apply({type:'donate',material,amount:need[material]})
 assert.equal(b.project.phase,'building');apply({type:'finish'},'a',7200000);return b
}
const collect=(species,region,source='seed')=>({type:'collect',species,region,source,hour:22,weather:species==='cloudbell'?'wind':'clear'})
const plant=(id,zone,habitat='woodland',season='spring',weather='clear')=>({type:'plant',id,zone,habitat,season,weather})
test('16 island species, collection provenance, one seed only, world and owner guards',()=>{
 const b=board(),s=make()
 assert.equal(Object.keys(species).length,16)
 assert.equal(apply(s,b,collect('cloudbell','ice')),null)
 const n=apply(s,b,collect('cloudbell','sky'));assert.ok(n)
 assert.equal(apply(n,b,collect('cloudbell','sky')),null)
 assert.equal(apply(n,b,plant(n.inventory[0].id,'personal'),'b'),null)
 assert.equal(gardenAction(n,b,{worldId:'b',actor:'a',revision:n.revision,now:0},plant(n.inventory[0].id,'personal')),null)
 const planted=apply(n,b,plant(n.inventory[0].id,'personal'));assert.equal(planted.inventory.length,0)
 assert.equal(apply(planted,b,plant(n.inventory[0].id,'public')),null)
 assert.equal(gardenView(planted,'a','b',0).personal.length,0)
})
test('conservatory funding gates habitats and park expands capacity; public collection one specimen per species',()=>{
 let b=board(),s=make();s=apply(s,b,collect('rainfern','amazon'))
 assert.equal(apply(s,b,plant(s.inventory[0].id,'public','tropical')),null)
 b=fund(b,'conservatory');assert.equal(gardenCapacity(b),24)
 s=apply(s,b,plant(s.inventory[0].id,'public','tropical','summer','rain'));assert.ok(s)
 assert.equal(gardenView(s,'a','b',s.specimens[0].matureAt).sharedSpecies,1)
 s=apply(s,b,collect('rainfern','amazon'),'b')
 assert.equal(apply(s,b,plant(s.inventory[0].id,'public','tropical'),'b'),null)
 b=fund(b,'park');assert.equal(gardenCapacity(b),32)
 assert.equal(gardenView(s,'other','b',0),null)
})
test('real elapsed growth phases and habitat/season/weather tradeoff, no death or timers',()=>{
 let b=board(),s=make();s=apply(s,b,collect('snowpine','ice'));s=apply(s,b,plant(s.inventory[0].id,'personal','alpine','winter','snow'),'a',1000)
 const p=s.specimens[0];assert.equal(growthStage(p,1000),'seed');assert.equal(growthStage(p,p.sproutAt),'sprout');assert.equal(growthStage(p,p.matureAt),'mature')
 s=apply(s,b,collect('snowpine','ice','sapling'));s=apply(s,b,plant(s.inventory[0].id,'personal','desert','summer','heat'),'a',1000)
 const q=s.specimens[1];assert.equal(growthStage(q,1000),'sprout');assert.ok(q.matureAt>p.matureAt)
})
test('64 actual stage meshes grounded and bounded',()=>{
 const scene=new T.Scene()
 for(const id of Object.keys(species))for(const stage of ['seed','sprout','mature','flower']){
  const g=botanicalPlant(scene,id,stage);const b=new T.Box3().setFromObject(g)
  assert.ok(Math.abs(b.min.y)<.002);assert.ok(b.max.y<3);let tris=0
  g.traverse(o=>{if(o instanceof T.Mesh)tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o instanceof T.InstancedMesh?o.count:1)})
  assert.ok(tris>0&&tris<30000);scene.remove(g)
 }
})

test('rare first discovery, wild regrowth, public watering and flowering stage',()=>{
 const b=board(),s=make(),action=collect('starbloom','moon')
 assert.equal(gardenAction(s,b,{worldId:'a',actor:'a',revision:0,now:0},action),null)
 assert.equal(apply(s,b,{...action,hour:12}),null)
 let n=apply(s,b,action)
 assert.ok(n.discovered.a.includes('starbloom'));assert.equal(apply(n,b,collect('starbloom','moon','sapling')),null)
 assert.equal(apply(n,b,action,'a',86399999),null)
 n=apply(n,b,action,'a',86400000)
 assert.equal(new Set(n.inventory.map(x=>x.id)).size,2)
 n=apply(n,b,plant(n.inventory[0].id,'public'),'a',86400000)
 const p=n.specimens[0];assert.equal(growthStage(p,p.matureAt),'mature')
 n=apply(n,b,{type:'water',id:p.id},'b',86400001);assert.ok(n.specimens[0].matureAt<p.matureAt)
 assert.equal(apply(n,b,{type:'water',id:p.id},'a',86400002),null)
 assert.equal(growthStage(n.specimens[0],n.specimens[0].flowerAt),'flower')
})