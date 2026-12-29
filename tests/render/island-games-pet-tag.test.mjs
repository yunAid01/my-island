import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {islandGames} from '../../src/app/motion/island-games.ts'
const root=(x=0,y=0,z=0)=>({visible:true,position:{x,y,z}})
test('native carry button checks actual current tools, persists, and requires nearby owner tag',t=>{
 const buttons=new Map(),menu={open:false,querySelector:()=>({prepend:b=>buttons.set(b.id,b)}),close(){}},old=globalThis.document
 globalThis.document={createElement:()=>({hidden:true,textContent:''}),querySelector:()=>menu,getElementById:()=>({before:b=>buttons.set(b.id,b)})}
 t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document})
 let active=0
 const actors=[{root:root(0)},{root:root(5)}],pet={root:root(.2)},tools=['net',''],notices=[]
 const game=islandGames({actors,active:()=>active,notice:s=>notices.push(s),
  riding:()=>false,tool:i=>tools[i],busy:()=>false,stow:()=>{tools[active]=''},school:{staying:()=>false,packet:()=>({})},
  fun:{canSwing:()=>true,packet:()=>({action:''})},
  companions:{model:(i,id)=>i===1&&id==='park'?pet:{}},extraFollowers:{pet:()=>undefined}})
 const button=buttons.get('petDash')
 game.tick(10000,true)
 assert(button.hidden);button.onclick();assert.equal(game.packet(),undefined,'direct click while tool held rejected');assert(!buttons.get('petScoop').hidden)
 tools[0]='';game.tick(10200,true);assert(!button.hidden)
 button.onclick();assert(game.carrying())
 actors[0].root.position.x=12;game.tick(30000,true);assert(game.carrying(),'not time limited')
 assert(button.hidden,'no voluntary release countdown')
 active=1;game.tick(30200,true);assert(button.hidden)
 button.onclick();assert.equal(game.packet(),undefined,'owner here too distant')
 actors[1].root.position.x=10.4;game.tick(30400,true);assert(!button.hidden)
 button.onclick();assert.equal(game.packet().kind,'recall')
 actors[1].root.position.x=5;game.tick(30600,true);active=0;game.tick(30800,true)
 assert.equal(game.packet(),undefined,'locally acknowledged actual tag cannot resurrect after owner moves')
 active=0;actors[0].root.position.x=0;tools[0]='net';game.tick(35000,true)
 const scoop=buttons.get('petScoop');assert(!scoop.hidden);scoop.onclick()
 assert.equal(tools[0],'');assert.equal(game.packet().scoop,true);assert(game.carrying())
 assert(notices.some(s=>s.includes('다시 주인 곁으로')))
})
test('actual lure controller reuses original pet roots, moves both, and restores natural trail on end',t=>{
 const buttons=new Map(),menu={open:false,querySelector:()=>({prepend:b=>buttons.set(b.id,b)}),close(){}},old=globalThis.document
 globalThis.document={createElement:()=>({hidden:true,textContent:''}),querySelector:()=>menu,getElementById:()=>({before:b=>buttons.set(b.id,b)})}
 t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document})
 const group=(x,z)=>{const a=new T.Group();a.position.set(x,0,z);return a}
 const actors=[{root:group(0,0)},{root:group(2,0)}],own=group(.5,.5),other=group(2,.5)
 const motions=[],model=(root)=>({root,move:(...a)=>motions.push(a)})
 const game=islandGames({actors,active:()=>0,notice(){},riding:()=>false,tool:i=>i===0?'rod':'',busy:()=>false,
  school:{staying:()=>false,packet:()=>({})},fun:{canSwing:()=>true,packet:()=>({action:''})},
  companions:{model:(i,id)=>i===0&&id==='boksul'?model(own):i===1&&id==='park'?model(other):{}},extraFollowers:{pet:()=>undefined}})
 game.tick(10000,true);const lure=buttons.get('petLure');assert(!lure.hidden);lure.onclick()
 assert.equal(game.packet().until,20000)
 game.tick(10100,true);game.follow(()=>0,.05,.1)
 assert(own.position.z<.5);assert(other.position.x<2);assert(motions.length===2)
 game.tick(20000,true);assert.equal(game.packet(),undefined)
 for(let i=0;i<25;i++){own.position.set(.5,0,.5);other.position.set(2,0,.5);game.follow(()=>0,.05,i)}
 assert.equal(own.position.z,.5);assert.equal(other.position.x,2)
})
