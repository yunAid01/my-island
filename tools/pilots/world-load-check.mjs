import test from 'node:test'
import assert from 'node:assert/strict'
import {measureLive} from './world-load-broker.mjs'
import {isRole} from '../../src/world/talk/pair.ts'

test('legacy four-client production-shaped rooms: actual connect cadence and isolation',async t=>{
 const result=await measureLive(t,[4],true)
 assert.equal(result.sessions,4);assert.equal(result.sockets,8)
 console.log('LEGACY4',JSON.stringify(result))
})
test('existing private-world connect: fourteen supported sessions, not five-seat runtime',async t=>{
 assert.equal(isRole(4),false,'this baseline measures the existing legacy range, not the five-seat pilot')
 const result=await measureLive(t,[4,4,4,2])
 assert.equal(result.sessions,14);assert.equal(result.sockets,14)
 console.log('LIVE14',JSON.stringify(result))
})
