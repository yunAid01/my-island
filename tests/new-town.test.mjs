import test from 'node:test'
import assert from 'node:assert/strict'
import {clearTownGround,nearTown,town,townBlocked,townDoor,townKeys,townReserved} from '../src/world/new-town.ts'
import {ground} from '../src/world/journey.ts'
import {homePath} from '../src/world/placement.ts'
import {districtLane,districtLanes} from '../src/world/harbor-district.ts'
import {storeBlocked} from '../src/world/high-street.ts'
import {tailorBlocked} from '../src/world/tailor-shop.ts'
import {stageBlocked} from '../src/world/concert.ts'
test('every new building has dry level ground, a paved door and room to pass',()=>{
 for(const k of townKeys){
  const s=town[k],d=townDoor(k)
  assert.equal(nearTown(d.x,d.z),k);assert.equal(townBlocked(d.x,d.z),false);assert.ok(townBlocked(s.x,s.z));assert.ok(townReserved(s.x,s.z))
  assert.notEqual(ground('home',0,d.x,d.z),null,k+' door');assert.ok(homePath(d.x,d.z,.6),k+' is on a lane')
  for(const o of townKeys)if(o!==k)assert.ok(Math.abs(s.x-town[o].x)>s.w+town[o].w||Math.abs(s.z-town[o].z)>s.d+town[o].d)
  for(let x=s.x-s.w;x<=s.x+s.w;x+=.4)for(let z=s.z-s.d;z<=s.z+s.d;z+=.4)assert.ok(!storeBlocked(x,z)&&!tailorBlocked(x,z)&&!stageBlocked(x,z)&&!districtLane(x,z,.9),k+' '+x+','+z)
 }
})
test('the whole new lane can be walked, from the fir to the falls',()=>{
 for(const line of districtLanes.slice(-2))line.slice(1).forEach(([u,v],i)=>{
  const [a,b]=line[i],n=Math.ceil(Math.hypot(u-a,v-b)/.4)
  for(let j=0;j<=n;j++){const x=a+(u-a)*j/n,z=b+(v-b)*j/n;if(z>-11.9)continue;assert.notEqual(ground('home',0,x,z),null,x+','+z);assert.equal(townBlocked(x,z),false)}
 })
})
test('ornaments and beds under the new buildings go back to their owner once',()=>{
 const m=town.mine,s={decor:[[1,m.x,m.z,0],[2,0,-20,0],[3,30,-20,0],[4]],freePlots:[{region:'home',x:town.pets.x,z:town.pets.z,crop:1},{region:'home',x:30,z:-20,crop:0},{region:'sky',x:m.x,z:m.z,crop:0}],seeds:[1,1,1]}
 assert.equal(clearTownGround(s),3);assert.deepEqual(s.decor,[[1],[2],[3,30,-20,0],[4]]);assert.equal(s.freePlots.length,2);assert.deepEqual(s.seeds,[1,2,1]);assert.equal(clearTownGround(s),0)
})
