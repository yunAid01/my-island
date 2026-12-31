import {playMenuDocument} from '../helpers/play-menu-dom.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {playMenu} from '../../src/render/hud/play-menu.ts'
import {hammerControls,hammerSetting} from '../../src/render/pets/toy-hammer.ts'
import {selectGuestStorage} from '../../src/render/online/island-storage.ts'

const pose=(role,x,fields={})=>({role,x,y:0,z:0,zone:'ice',seed:42,action:'',age:0,...fields})
function harness(t,role,online,zone='ice'){
 const doc=globalThis.document,storage=globalThis.localStorage
 selectGuestStorage(role)
 t.after(()=>{globalThis.document=doc;globalThis.localStorage=storage;selectGuestStorage(0)})
 const choices={}
 globalThis.document=playMenuDocument(choices)
 const values=new Map()
 globalThis.localStorage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)}
 let time=10,blocked=false
 const actors=[0,1,2,3].map(()=>({root:{position:{x:0,y:0,z:0},rotation:{},visible:true,getObjectByName(){}},
  play(game,world,age,hit,seat,away,act){this.game=game;this.age=age;this.hit=hit;this.act=act}}))
 const active=()=>role%2,now=()=>time,players=actors.slice(role&2,(role&2)+2)
 const fun=playMenu(players,active,now,()=>true,()=>{},()=>{},online,()=>zone==='home')
 const poses=new Map(),button={hidden:true}
 const toy=hammerControls({players,active,now,button,fun,zone:()=>zone,seed:()=>42,
  riding:()=>undefined,blocked:()=>blocked,notice:()=>{},get:online?(r=>poses.get(r)??null):undefined})
 const step=(clock=10)=>{
  time=clock;fun.tick(time)
  const hits=toy.tick()
  fun.draw(time,poses.get(role^1)??null,online,time,hits,toy.directions(),toy.pressures())
  return hits
 }
 return {toy,fun,step,poses,button,choices,actors,values,block(){blocked=true}}
}
test('direct action uses the closest guest and keeps the target locked',t=>{
 const {step,poses,choices,actors,button,fun,toy}=harness(t,0,true)
 assert.ok(!choices.hammer)
 poses.set(1,pose(1,.31,{seed:41}));poses.set(2,pose(2,-1.2));poses.set(3,pose(3,.95))
 step()
 assert.equal(button.hidden,false);assert.match(button.textContent,/혜린/)
 button.onclick()
 assert.equal(fun.packet(10).hammerTarget,3)
 assert.equal(actors[0].root.rotation.y,Math.PI/2)
 poses.set(2,pose(2,-.4));assert.deepEqual(step(10.625),[0,0,0,1])
 assert.equal(actors[0].game,'hammer')
 assert.equal(button.hidden,true);assert.equal(toy.key({code:'KeyH',repeat:true}),true)
 step(11.1);assert.match(button.textContent,/효선/)
 assert.equal(toy.key({code:'KeyH',preventDefault(){}}),true)
 assert.equal(fun.packet(11.1).action,'')
 toy.release()
 assert.equal(fun.packet(11.1).hammerTarget,2)
})
test('H charges until release without repeats, cancels on lost targets and clears for the next tap',t=>{
 const {toy,step,poses,fun,button}=harness(t,2,true,'home')
 const down=(repeat=false)=>toy.key({code:'KeyH',repeat,preventDefault(){}})
 poses.set(0,pose(0,1,{zone:'home'}))
 step();down();step(10.1)
 assert.equal(fun.packet(10.1).action,'','a tap never starts the whirl')
 step(10.7);down(true)
 assert.match(button.textContent,/%/)
 const whirl=fun.packet(10.7)
 assert.ok(whirl.action==='hammer'&&whirl.age>1&&whirl.age<=2&&whirl.hammerPower===undefined)
 const walk=fun.drive(1,0,.1);assert.ok(walk.x>0&&walk.x<1)
 step(16.1);toy.release()
 assert.equal(toy.packet().hammerPower,100)
 assert.equal(fun.packet(16.1).hammerTarget,0)
 assert.equal(step(16.725)[0],1)
 assert.equal(toy.pressures()[0].crush.power,1)
 assert.equal(toy.pressures()[2].power,1)
 step(17.3);down();poses.clear();step(18);toy.release()
 assert.equal(fun.packet(18).action,'')
 poses.set(1,pose(1,.7,{zone:'home'}));step(19)
 down();step(21);toy.release()
 assert.ok(toy.packet().hammerPower>10&&toy.packet().hammerPower<90)
 step(23);button.onclick()
 assert.equal(toy.packet().hammerPower,undefined)
})
test('guest sees a cross-pair hit and can disable both sending and receiving from the life menu',t=>{
 const {step,poses,actors,toy,button,values}=harness(t,3,true)
 poses.set(0,pose(0,1,{action:'hammer',hammerTarget:3,age:.3}))
 step();step(10.325)
 assert.ok(actors[3].hit>.99)
 assert.equal(actors[2].hit,0)
 const option=hammerSetting(1)
 option.onclick()
 step(10.35)
 assert.equal(actors[3].hit,0);assert.equal(button.hidden,true)
 assert.equal(toy.packet().hammerOff,true);assert.equal(values.size,1)
 option.onclick()
 step(11);assert.equal(actors[3].hit,0)
})
test('offline distance and visibility guard keyboard and button, including a stale click',t=>{
 const {step,toy,actors,button,fun,block}=harness(t,0,false)
 const peer=actors[1].root
 peer.position.x=1.7;step();assert.equal(button.hidden,false)
 peer.visible=false;button.onclick();step()
 assert.equal(button.hidden,true);assert.equal(fun.packet(10).action,'')
 peer.visible=true;step();block()
 toy.key({code:'KeyH',preventDefault(){}})
 assert.equal(fun.packet(10).action,'')
})

test('peaceful main island allows harmless consensual hammer animation without monster combat',t=>{
 const {toy,fun,button,step,poses}=harness(t,0,true,'home')
 poses.set(1,pose(1,.7,{zone:'home',action:'hammer',hammerTarget:0,age:.625}))
 assert.ok(step()[0]>.99)
 assert.equal(toy.packet().hammerOff,undefined)
 poses.set(1,pose(1,.7,{zone:'home'}))
 step(11);assert.equal(button.hidden,false)
 button.onclick()
 assert.equal(fun.packet(11).action,'hammer')
 assert.equal(fun.packet(11).hammerTarget,1)
})

test('the peaceful main island actually displays outgoing and incoming swings through the hit window',t=>{
 const {fun,step,poses,button,actors}=harness(t,0,true,'home')
 poses.set(1,pose(1,.7,{zone:'home'}));step();button.onclick()
 step(10.625)
 assert.equal(fun.packet(10.625).action,'hammer')
 assert.equal(actors[0].game,'hammer');assert.ok(actors[1].hit>.99)
 step(11.1)
 poses.set(1,pose(1,.7,{zone:'home',action:'hammer',hammerTarget:0,age:.625}))
 step(11.2)
 assert.equal(actors[1].game,'hammer');assert.ok(actors[0].hit>.99)
})

test('the target sees the whirl grow without restarts, then stays flat past the swing and drops an own charge',t=>{
 const {step,poses,actors,toy,fun}=harness(t,1,true,'home')
 const from=fields=>poses.set(0,pose(0,1,{zone:'home',action:'hammer',hammerTarget:1,...fields}))
 from({age:1.1});step(10);step(10.4)
 assert.equal(actors[0].game,'hammer');const early=actors[0].age
 from({age:1.3});step(10.5)
 assert.ok(early>1.5&&Math.abs(actors[0].age-early-.1)<1e-6,'a repeated packet keeps one continuous spin')
 toy.key({code:'KeyH',preventDefault(){}});step(10.8);assert.equal(fun.whirling(),true)
 from({age:.02,hammerPower:100});step(11);assert.ok(actors[0].age<.1)
 step(11.35);assert.ok(actors[1].act.crush.age<.1);assert.equal(actors[0].act.reach,1)
 step(11.4);assert.equal(fun.whirling(),false);assert.equal(fun.packet(11.4).action,'')
 poses.set(0,pose(0,1,{zone:'home'}))
 step(12.2);assert.equal(actors[1].act.crush.power,1)
 step(13);step(13.1);assert.equal(actors[1].act.crush,undefined)
})
