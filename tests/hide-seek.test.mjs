import test from 'node:test'
import assert from 'node:assert/strict'
import {readPose,publicPose} from '../src/world/talk/pair.ts'
import {roundView,beginRound,tag,concealed} from '../src/world/social/hide-seek.ts'
const player=(role,x,game)=>({role,x,y:0,z:0,yaw:0,zone:'home',seed:0,wave:false,age:0,action:'',game})
const g={kind:'seek',round:50000},a=player(2,0,g)
const hide={kind:'hide',host:2,round:50000},b=player(1,1,hide),c=player(0,10,hide),d=player(3,0)
const team=[a,b,c,d]
test('the host starts only with real joiners. Nobody can be tagged during the countdown',()=>{
 assert.equal(beginRound(a,[a,d],55000),undefined)
 assert.equal(beginRound(a,team,88000),undefined)
 const host={...a,game:beginRound(a,team,55000)},all=[host,b,c,d]
 assert.equal(host.game.team,3)
 assert.equal(roundView(b,all,56000).phase,'count')
 assert.equal(roundView(b,all,53000).seconds,12)
 assert.equal(roundView(b,all,57000).seconds,10)
 assert.ok(concealed(b,host,all,56000))
 assert.equal(tag(host,all,56000),undefined)
 assert.equal(roundView(d,all,56000),undefined)
 assert.equal(roundView(b,[b,c],56000),undefined)
})
test('nearby hiders reappear, and tagging ends only when all remaining players are found',()=>{
 const host={...a,game:beginRound(a,team,55000)},all=[host,b,c,d],now=67000
 assert.equal(concealed(b,host,all,now),false)
 assert.ok(concealed(c,host,all,now))
 const hit=tag(host,all,now)
 assert.equal(hit.found,2)
 const seeker={...host,game:hit},rest=[seeker,b,c,d]
 assert.equal(roundView(b,rest,now).phase,'caught')
 assert.equal(roundView(seeker,rest,now).phase,'search')
 assert.equal(tag(seeker,rest,now),undefined)
 assert.equal(roundView(seeker,[seeker,b,d],now).phase,'won')
 assert.equal(roundView(seeker,rest,127001).phase,'timeout')
 assert.equal(tag({...seeker,x:10},rest,127001),undefined)
})
test('only valid, bounded, non-self hide invites and results go across the public channel',()=>{
 for(const p of team)assert.deepEqual(readPose(publicPose(p),p.role^1).game,p.game)
 const running=beginRound(a,team,55000)
 assert.deepEqual(readPose(publicPose({...a,game:running}),0).game,running)
 for(const game of [{...hide,host:2},{...g,round:-1},{...g,team:3},{...running,team:7},{...running,found:8},
  {...running,go:999999},{...g,secret:true},{kind:'hide',round:2,host:5}]){
  assert.equal(readPose({...a,game},0),null)
  assert.equal(publicPose({...a,game}).game,undefined)
 }
})
