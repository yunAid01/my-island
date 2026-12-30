import test from 'node:test'
import assert from 'node:assert/strict'
import {crossing,cruise,homeAt,homeward,mayLand,rideAt,rideCoast,rideShot,rideStart,treadmill} from '../../../src/world/travel/island-ride.ts'

test('the train waits for its doors, pulls away and never runs backwards or jumps',()=>{
 assert.equal(rideAt(0),rideStart);assert.equal(rideAt(1),rideStart)
 for(let t=0;t<60;t+=.1){const step=rideAt(t+.1)-rideAt(t);assert.ok(step>=0&&step<=cruise*.1+1e-6)}
})
test('the shortest trip has reached the sea, and coming home ends at the platform',()=>{
 assert.ok(rideAt(crossing)>rideCoast)
 assert.equal(homeAt(homeward),rideStart);assert.ok(homeAt(0)>homeAt(homeward/2))
})
test('a slow download only makes the sea longer; the island never opens before it has arrived',()=>{
 assert.equal(mayLand(600,false,true),false);assert.equal(mayLand(2,true,false),false)
 assert.equal(mayLand(2,true,true),true);assert.equal(mayLand(crossing,true,false),true)
 assert.equal(rideShot(rideStart,0),'platform');assert.equal(rideShot(rideCoast,0),'window')
 assert.deepEqual([0,6,12,18].map(s=>rideShot(5000,s)),['side','chase','waves','side'])
})
test('repeating sea scenery always stays around the train',()=>{
 for(const x of [100,900,40000]){const at=treadmill(x,98,126,60);assert.ok(at<=Math.max(98,x-60)&&at>x-60-126-1)}
})
