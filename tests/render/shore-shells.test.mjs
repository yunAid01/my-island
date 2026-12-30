import test from 'node:test'
import assert from 'node:assert/strict'
import {longCoasts} from '../../src/world/homestead/long-shore.ts'
import {onSand,shellSites} from '../../src/render/highland/shore-shells.ts'

test('shells and starfish lie on bare sand, never on grass, rails or roads',()=>{
 const sites=longCoasts.flatMap((c,n)=>shellSites(c.line,n+71))
 assert.ok(sites.length>10)
 for(const {x,z} of sites)assert.ok(onSand(x,z),x+','+z)
 assert.equal(onSand(0,0),false,'the plaza is not a beach')
})
