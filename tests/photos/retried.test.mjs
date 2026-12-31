import test from 'node:test'
import assert from 'node:assert/strict'
import {setImmediate as settle} from 'node:timers/promises'
import {retried} from '../../src/app/photos/retried.ts'

test('a home photo that could not be fetched comes back without a reload',async()=>{
 let online=false,calls=0
 const frame=retried(async()=>{calls++;if(!online)throw Error('offline')})
 const look=async now=>{frame.want(1,now);await settle()}
 await look(0);await look(16);assert.equal(calls,1,'not every frame')
 await look(2100);assert.equal(calls,2);await look(4200);assert.equal(calls,2,'waits longer each time')
 online=true;await look(6200);assert.equal(calls,3);await look(99999);assert.equal(calls,3,'once it is there it is not fetched again')
 frame.want(2,100000);await settle();assert.equal(calls,4,'a changed album is fetched')
})
test('coming back into the room asks at once',async()=>{
 let calls=0;const frame=retried(async()=>{calls++;throw Error('offline')})
 frame.want(1,0);await settle();frame.leave();frame.want(1,20);await settle();assert.equal(calls,2)
})
