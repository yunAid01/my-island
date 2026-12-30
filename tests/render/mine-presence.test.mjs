import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Scene} from 'three'
import {roommates,indoorPose} from '../../src/render/people/roommates.ts'
import {publicPose,readPose} from '../../src/world/talk/pair.ts'
import {validRoomKey,sameRoom} from '../../src/world/homes/indoor-presence.ts'
import {advanceMineSwing,validMineMotion,mineFrom,mineUntil} from '../../src/world/forge/mine-motion.ts'
import {emptyBag,breakVein,veinReady} from '../../src/world/forge/mine.ts'
import {noShares,trade,price} from '../../src/world/shops/stock-market.ts'
const pose=(role,room,action='',age=0)=>({role,room,zone:'room',seed:0,x:role*2,y:0,z:0,yaw:0,wave:false,action,age})
const packet=p=>JSON.parse(JSON.stringify(publicPose(p)))
test('each of four roles shares identical new room identities, but cannot send forged mining phases elsewhere',()=>{
 for(const room of ['shop:exchange','shop:mineshop','shop:mine']){assert.ok(validRoomKey(room));for(const sender of [0,1,2,3])for(const observer of [0,1,2,3].filter(i=>i!==sender)){
  const action=room==='shop:mine'?'mine':'',p=pose(sender,room,action,action?.9:0)
  const wire=packet({...p,mine:{private:true},shares:{private:true}});assert.deepEqual(wire,p);assert.ok(sameRoom(readPose(wire,observer),room))
 }}
 for(const p of [pose(1,'shop:exchange','mine',.9),pose(1,'shop:mine','mine',-.1),pose(1,'shop:mine','mine',1.7),{...pose(1,'shop:mine','mine',.9),zone:'home'}])assert.equal(readPose(p,0),null)
 for(let t=0;t<12;t+=.011){const phase=advanceMineSwing(.9,t);assert.ok(phase>=mineFrom&&phase<mineUntil&&validMineMotion('room','shop:mine',phase))}
})
test('all three other players render in the same cave and show generic pickaxe swings without publishing ore or inventory',()=>{
 const actor=new Group(),scene=new Scene(),camera=new PerspectiveCamera(46,1,.1,90);scene.add(actor);camera.position.set(5,7,11);camera.lookAt(0,1,0)
 const view={actor,scene,camera,key:'shop:mine',clear:(x,z)=>Math.abs(x)<10&&Math.abs(z)<10,focus:false},team=roommates()
 const remote=[1,2,3].map(role=>({...pose(role,view.key,'mine',.9)}));assert.equal(team.draw(view,remote,0,.05),'1,2,3')
 for(const role of [1,2,3]){const root=team.root(role);assert.ok(root);const pick=root.userData.pick;assert.ok(pick&&pick.getObjectByName('pickaxe-0'));assert.ok(pick.parent)}
 const first=team.root(1).userData.pick;team.draw(view,remote,.3,.05);assert.equal(team.root(1).userData.pick,first)
 team.draw(view,[pose(1,'shop:exchange'),...remote.slice(1)],1,.05);assert.equal(team.root(1),undefined)
 team.clear();assert.deepEqual(scene.children,[actor]);assert.equal(indoorPose(view).action,'')
})
test('four friends see the same quote at a shared time but keep personal balances, holdings, and ore cooldowns',()=>{
 const now=Date.UTC(2026,11,26,3),people=Array.from({length:4},()=>({miles:9000,mine:emptyBag(),shares:noShares()}))
 const quote=price(3,now);assert.ok(people.every(()=>price(3,now)===quote));assert.equal(trade(people[0],3,2,now),'');assert.equal(people[0].shares.held[3],2);assert.equal(people[1].shares.held[3],0)
 for(const p of people)assert.ok(breakVein(p,0,now,()=>.01));assert.ok(people.every(p=>!veinReady(p,0,now)))
 for(const p of people)assert.equal(breakVein(p,0,now,()=>.01),undefined)
 assert.equal(people[0].mine.ores[0],people[1].mine.ores[0]);assert.notEqual(people[0].mine,people[1].mine)
})
