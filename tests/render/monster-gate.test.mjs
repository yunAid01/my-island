import test from 'node:test'
import assert from 'node:assert/strict'
import {gateChoice} from '../../src/render/hud/gate-menu.ts'

test('leaving the portal cancels a pending fight and the last difficulty wins',async()=>{
 let finish
 const ready=new Promise(resolve=>{finish=resolve})
 const calls=[]
 const pick=gateChoice(ready,(level,fight)=>calls.push([level,fight()]),()=>assert.fail())
 const left=pick.start('하')
 pick.cancel()
 finish(()=>42)
 await left
 assert.deepEqual(calls,[])
 await Promise.all([pick.start('중'),pick.start('상')])
 assert.deepEqual(calls,[['상',42]])
})

test('a failed late download leaves the player at the open portal',async()=>{
 let notices=0
 const pick=gateChoice(Promise.resolve(undefined),()=>assert.fail(),()=>notices++)
 await pick.start('하')
 assert.equal(notices,1)
})
