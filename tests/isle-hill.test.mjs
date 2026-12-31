import test from 'node:test'
import assert from 'node:assert/strict'
import {ground} from '../src/world/travel/journey.ts'
import {hillLot,yardMiddle} from '../src/world/homestead/sites.ts'
import {highlandLevel} from '../src/world/homestead/hill-steps.ts'
import {decode} from '../src/world/build/pieces.ts'
import {onPlot} from '../src/world/build/plots.ts'
import {buildSession} from '../src/world/build/session.ts'
import {firstSave} from '../server/four-worlds/save.js'
import {validProfile} from '../server/profile-state.js'

const wall=7,piece=(x,z,turn=0)=>({code:wall,tint:0,x,z,turn})
test('the fifth member builds in the yard on the hill, and only there',()=>{
 const p=firstSave(hillLot),world={role:hillLot,ground:(x,z)=>ground('home',0,x,z),blocked:()=>false,people:[{x:40,z:-130.6}]}
 const s=buildSession({read:()=>p.home.build??'',write:t=>{p.home.build=t},yard:()=>[],home:()=>p.home,world:()=>world}),m=yardMiddle(hillLot)
 const spot={x:m.x+5,z:m.z+2}
 assert.equal(s.add([piece(spot.x,spot.z)]).error,'')
 assert.ok(Math.abs(s.site().standing[0].y-highlandLevel)<.05,'it stands on the hill')
 assert.match(s.add([piece(m.x+30,m.z)]).error,/마당/)
 assert.match(s.add([piece(32,-144.6)]).error,/마당/,'the little farm stays free')
 assert.match(s.add([piece(40,-130)]).error,/길/,'the way to the door stays open')
 assert.match(s.add([piece(53,-120)]).error,/길|마당/,'and so does the road to the lighthouse')
 assert.equal(s.add([piece(51.8,-141.6)]).error,'','the old road to the north shore is part of the yard now')
 const [back]=decode(hillLot,p.home.build)
 assert.ok(Math.hypot(back.x-spot.x,back.z-spot.z)<.04)
 assert.ok(validProfile(p,hillLot%2),'each world keeps it with the rest of the save')
 assert.ok(!onPlot(0,spot.x,spot.z))
})
