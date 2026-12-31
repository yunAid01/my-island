import test from 'node:test'
import assert from 'node:assert/strict'
import {mineCavern} from '../../src/render/forge/mine-cavern.ts'
import {interior,entrance,interiorClear,nearestStand,stepInterior} from '../../src/world/shops/shop-interiors.ts'
import {mineRoom} from '../../src/render/forge/mine-room.ts'
import {onWall} from '../../src/render/forge/cave/shell.ts'
import {fromTrack} from '../../src/render/forge/cave/plan.ts'
import {veinCount} from '../../src/world/forge/mine.ts'

test('cave relief is deterministic, low at the floor and high over the playable room',()=>{
 const {x,z,stands}=interior('mine'),[wall,floor]=mineCavern(x,z,stands),[again,againFloor]=mineCavern(x,z,stands)
 assert.deepEqual(wall.geometry.attributes.position.array,again.geometry.attributes.position.array)
 assert.deepEqual(wall.geometry.attributes.color.array,again.geometry.attributes.color.array)
 const p=wall.geometry.attributes.position
 assert.ok(wall.geometry.index.count/3<18000,'one shell within previous triangle count')
 let ceiling=0
 for(let i=0;i<p.count;i++){assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)));if(p.getY(i)>4.1)ceiling++}
 assert.ok(ceiling>100)
 assert.equal(floor.material.map,againFloor.material.map)
 assert.equal(floor.material.map.image.data.length,128*128*4)
 assert.deepEqual(floor.geometry.attributes.color.array,againFloor.geometry.attributes.color.array)
 const ground=floor.geometry.attributes.position
 for(let i=0;i<ground.count;i++)if(interiorClear('mine',ground.getX(i),ground.getZ(i)))assert.ok(Math.abs(ground.getY(i))<.075)
 assert.ok(interiorClear('mine',entrance('mine').x,entrance('mine').z))
})
test('existing mine ore positions, accessible approach, visibility and hit animation remain intact',()=>{
 const s=mineRoom(),stands=interior('mine').stands.filter(o=>o.id.startsWith('vein'))
 const ores=[];s.scene.traverse(o=>{if(o.name==='vein-ore')ores.push(o)})
 assert.equal(ores.length,veinCount)
 for(const [i,stand] of stands.entries()){
  assert.equal(ores[i].parent.position.x,stand.x);assert.equal(ores[i].parent.position.z,stand.z)
  const approaches=[[stand.x,stand.z+stand.d+.46],[stand.x-stand.w-.46,stand.z],[stand.x+stand.w+.46,stand.z],[stand.x,stand.z-stand.d-.46]]
  assert.ok(approaches.some(([x,z])=>interiorClear('mine',x,z)&&nearestStand('mine',x,z)?.id===stand.id))
  s.ready(i,false);assert.equal(ores[i].visible,false);s.ready(i,true);assert.equal(ores[i].visible,true)
 }
 const e=entrance('mine');assert.ok(stepInterior('mine',e.x,e.z,0,-.1).z<e.z)
 s.tick(1);s.hit(0);s.tick(1.05);assert.notEqual(ores[0].parent.position.y,0)
 s.tick(1.3);assert.equal(ores[0].parent.position.y,0)
})

test('the dark cave keeps few real lights, dripstone roots in rock, and nothing new stands where people walk',()=>{
 const s=mineRoom(),{x,z,stands}=interior('mine'),[wall]=mineCavern(x,z,stands),lights=[];s.scene.traverse(o=>{if(o.isPointLight)lights.push(o)})
 assert.ok(lights.length<=4,'phones pay for every light on every pixel')
 for(const [px,pz] of [[-8.2,-5.2],[2.6,-6],[9,.3]]){const p=onWall(wall,px,4.1,pz);assert.ok(Math.hypot(p.x-px,p.z-pz)<2.2&&Math.abs(p.y-4.1)<1.2)}
 for(const v of stands.filter(o=>o.id.startsWith('vein')||o.id==='prop'))assert.ok(fromTrack(v.x,v.z)>.36+v.w,v.id+' keeps off the rails')
 // Everyone has a little light; the helmet carries much more.
 const head=lights.at(-1);s.lampAt({x:0,z:0});const bare=head.intensity;s.lampAt({x:0,z:0},0,true);assert.ok(bare>0&&head.intensity>bare&&head.distance>7);s.lampAt(undefined);assert.equal(head.intensity,0)
 const glints=s.scene.getObjectByName('cave-glints').geometry.attributes.color,sum=()=>glints.array.reduce((a,b)=>a+b,0)
 for(let i=0;i<veinCount;i++)s.ready(i,true);s.tick(2);assert.ok(sum()>0);for(let i=0;i<veinCount;i++)s.ready(i,false);s.tick(2);assert.equal(sum(),0,'a resting vein does not glint')
})
