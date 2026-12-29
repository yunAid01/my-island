import test from 'node:test'
import assert from 'node:assert/strict'
import {commandMail,readCommand} from '../../src/world/pet-commands/data.ts'
import {advance,flight,landing,longest,release,toyAt} from '../../src/world/pet-commands/fetch.ts'
import {fetchAct} from '../../src/world/pet-commands/fetch-acts.ts'

const flat=()=>0,owner={x:0,z:0,yaw:0}
const toss=(toy,to)=>({toy,start:0,from:{x:.3,y:0,z:.5},to,first:1})
function game(toy,floor=flat){
 const t=toss(toy,landing(owner,toy,floor)),pets=[0,1,2,3,4].map(i=>({x:(i-2)*1.1,z:-1.4})),spots=pets.map(p=>({...p})),seen=[]
 let chase={phase:'chase',since:0},caught
 for(let now=0;now<longest+1&&chase.phase!=='done';now+=1/60){
  pets.forEach((pos,place)=>{
   const act=fetchAct(t,chase,{place,pos,spot:spots[place]},owner,now,floor),d=Math.hypot(act.x-pos.x,act.z-pos.z),step=Math.min(d,(act.speed??7.5)/60)
   assert.ok([act.x,act.z,act.yaw,act.hop].every(Number.isFinite))
   if(d>1e-6){pos.x+=(act.x-pos.x)/d*step;pos.z+=(act.z-pos.z)/d*step}
  })
  const next=advance(chase,t,pets[1],owner,now)
  if(next.phase!==chase.phase){seen.push(next.phase);if(chase.phase==='chase')caught={now,...toyAt(t,now)}}
  chase=next
 }
 return {t,seen,caught}
}
test('a ball is picked up from the ground, carried home and handed over',()=>{
 const {seen,caught}=game('ball')
 assert.deepEqual(seen,['grab','back','give','done'])
 assert.ok(caught.landed)
})
test('a disc is caught in the air',()=>{
 const {t,seen,caught}=game('disc')
 assert.deepEqual(seen,['back','give','done'])
 assert.ok(caught.y>.9&&Math.abs(caught.now-release-flight(t))<.1)
})
test('toys start at the hand, never sink and come to rest where they were aimed',()=>{
 for(const toy of ['ball','disc']){
  const t=toss(toy,{x:2,y:.2,z:6})
  let last=toyAt(t,release)
  assert.ok(Math.hypot(last.x-t.from.x,last.z-t.from.z)<.01&&Math.abs(last.y-1.2)<.02)
  for(let now=release;now<8;now+=1/60){
   const p=toyAt(t,now)
   assert.ok(p.y>=.05&&Math.hypot(p.x-last.x,p.y-last.y,p.z-last.z)<.32,toy+' jumps at '+now)
   last=p
  }
  assert.ok(last.landed&&Math.hypot(last.x-2,last.z-6)<.01)
 }
})
test('a throw turns away from a wall, and a cramped corner refuses it',()=>{
 const wall=(x,z)=>z<2?0:null,to=landing(owner,'ball',wall)
 assert.ok(to&&to.z<2&&Math.hypot(to.x,to.z)>3)
 assert.equal(landing(owner,'ball',(x,z)=>Math.hypot(x,z)<2?0:null),undefined)
 const kept=landing(owner,'disc',flat,p=>p.z<5)
 assert.ok(kept.z<5&&Math.hypot(kept.x,kept.z)>4,'stays in view')
 assert.deepEqual(game('ball',wall).seen,['grab','back','give','done'])
})
test('a throw survives the trip to a friend; a broken one is ignored',()=>{
 const said={toss:{toy:'disc',to:{x:1,y:0,z:-4},first:3}}
 assert.deepEqual(readCommand(JSON.parse(JSON.stringify(commandMail(said)))),said)
 for(const bad of [{toy:'brick'},{first:9},{first:1.5},{to:{x:NaN,y:0,z:0}},{to:{x:900,y:0,z:0}},{to:null}])
  assert.equal(readCommand(commandMail({toss:{...said.toss,...bad}})),undefined)
})
