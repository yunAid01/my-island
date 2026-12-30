import test from 'node:test'
import assert from 'node:assert/strict'
import {latePicture} from '../../src/render/icons/late-picture.ts'

test('an icon sheet fills in when it arrives, also after one failed try',async t=>{
 const made=[],before=globalThis.document
 globalThis.document={createElement:()=>({}),head:{append:s=>made.push(s)}}
 t.after(()=>{globalThis.document=before});t.mock.timers.enable({apis:['setTimeout']})
 await latePicture('.a',async()=>'data:one');assert.equal(made[0].textContent,'.a{background-image:url("data:one")}')
 let tries=0
 const second=latePicture('.b',async()=>{if(!tries++)throw Error('offline');return 'data:two'})
 for(let i=0;i<9;i++)await Promise.resolve()
 t.mock.timers.tick(3000);await second
 assert.equal(tries,2);assert.match(made[1].textContent,/^\.b\{.*data:two/)
})
