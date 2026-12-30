import test from 'node:test'
import assert from 'node:assert/strict'
import {expressRail as r,expressGate} from '../../src/world/homestead/west-express.ts'
import {westStation,westStationDoor} from '../../src/world/homestead/west-station-geometry.js'
import {stationBlocked,setWestStationLayout,nearStation} from '../../src/world/city/city.ts'
import {joiner} from '../../src/render/parts/house-kit.ts'
import {expressFence} from '../../src/render/grand-station/express-fence.ts'

test('only the express has two continuous fences inside its existing collision margin',()=>{
 const k=joiner(123)
 expressFence(k)
 const p=k.bake('fence').geometry.attributes.position
 setWestStationLayout(true)
 try{
  for(const side of [-1,1]){
   const bins=new Set()
   for(let i=0;i<p.count;i++){
    const u=p.getX(i),v=p.getZ(i)
    if((v-r.center)*side<0)continue
    assert.ok(Math.abs(v-r.center)>1.36)
    assert.ok(stationBlocked(westStation.x+v,westStation.z-u))
    if(p.getY(i)>1.6)bins.add(Math.floor(u))
   }
   for(let u=9;u<expressGate.run-2;u++)assert.ok(bins.has(u))
  }
  assert.ok(nearStation(westStationDoor.x,westStationDoor.z))
 }finally{setWestStationLayout(false)}
 assert.equal(stationBlocked(westStation.x+r.center,westStation.z-25),false)
})
