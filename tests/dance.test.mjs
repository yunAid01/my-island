import {playMenuDocument} from './helpers/play-menu-dom.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {playNames} from '../src/world/fair/play.ts'
import {danceStep,isDance} from '../src/world/quests/dance.ts'
import {playMenu} from '../src/render/hud/play-menu.ts'
import {readPose} from '../src/world/talk/pair.ts'

const dances=['dance','twirl','disco']
test('three numbered dances keep the original wire action, each with its own mirrored score',()=>{
 assert.deepEqual(Object.keys(playNames).filter(isDance),dances)
 for(const [i,action] of dances.entries()){
  assert.equal(playNames[action],'커플댄스 '+(i+1)+'번')
  for(let role=0;role<4;role++){
   const pose={role,zone:'home',seed:0,x:0,y:0,z:0,yaw:0,action,age:0,wave:false}
   assert.ok(readPose(pose,role^1))
  }
  let spin=0,hop=0,step=0
  for(let n=0;n<480;n++){
   const t=1797851200+n/60
   const a=danceStep(action,t,0),b=danceStep(action,t,1)
   assert.equal(a.hop,b.hop)
   for(const key of ['shift','lean','turn','spin'])assert.ok(Math.abs(a[key]+b[key])<1e-6)
   assert.deepEqual(a.limbs[0],b.limbs[1])
   assert.equal(Math.min(...a.limbs.map(l=>l.lift)),0)
   hop=Math.max(hop,a.hop)
   spin=Math.max(spin,Math.abs(a.spin))
   step=Math.max(step,...a.limbs.map(l=>l.out))
  }
  assert.equal(spin>6,action==='twirl')
  assert.equal(hop>.15,action==='disco')
  assert.equal(step>.08,action==='dance')
 }
})

function controls(online,seat){
 const choices={}
 globalThis.document=playMenuDocument(choices)
 const players=[0,1].map(()=>({root:{visible:true,rotation:{},position:{},getObjectByName(){}},play(game){this.action=game}}))
 const fun=playMenu(players,()=>seat,()=>1,()=>true,()=>{},()=>{},online)
 return {fun,players,choose(game){fun.toggle();choices[game].onclick()}}
}

test('play opens on six toys, keeps dances together and omits unavailable outings',t=>{
 const original=globalThis.document
 t.after(()=>{globalThis.document=original})
 const {fun}=controls(false,0)
 fun.toggle()
 const menu=document.body.children.find(el=>el.id==='playMenu')
 const tabs=menu.querySelector('nav').children
 assert.equal(menu.querySelector('.toys').children.length,6)
 assert.equal(tabs[2].hidden,true)
 tabs[1].onclick()
 assert.equal(menu.querySelector('.toys').hidden,true)
 assert.equal(menu.querySelector('.friends').hidden,false)
 assert.equal(menu.querySelector('.friends').children.filter(b=>b.dataset.game).length,3)
 fun.toggle();fun.toggle()
 assert.equal(menu.querySelector('.toys').hidden,false)
})

test('one-device pair starts and stops together, while online partners join on their own clocks',()=>{
 const original=globalThis.document
 try{
  for(const game of dances){
   const solo=controls(false,1)
   solo.choose(game)
   solo.fun.draw(20,null,false)
   assert.deepEqual(solo.players.map(p=>p.action),[game,game])
   solo.fun.drive(1,0,.02)
   solo.fun.draw(21,null,false)
   assert.deepEqual(solo.players.map(p=>p.action),['',''])
   const a=controls(true,0),b=controls(true,1)
   a.choose(game)
   a.fun.draw(22,b.fun.packet(2),true,1234)
   assert.deepEqual(a.players.map(p=>p.action),[game,''])
   b.choose(game)
   a.fun.draw(35,b.fun.packet(15),true,1247)
   b.fun.draw(15,a.fun.packet(35),true,1247)
   for(const i of [0,1])assert.deepEqual(a.fun.dance(i,1247),b.fun.dance(i,1247))
   b.fun.key({code:'Escape'})
   a.fun.draw(36,b.fun.packet(16),true,1248)
   assert.deepEqual(a.players.map(p=>p.action),[game,''])
   assert.equal(a.fun.dance(1,1248),undefined)
   a.fun.clear()
   assert.equal(a.fun.dance(0,1249),undefined)
  }
 }finally{globalThis.document=original}
})
