import test from 'node:test'
import assert from 'node:assert/strict'
import {homeSites} from '../src/world/homestead/sites.ts'
import {decode,encode,grid} from '../src/world/build/pieces.ts'
import {kindOf,propCodeOf,slotCode} from '../src/world/build/kinds.ts'
import {snap,tryPiece} from '../src/world/build/rules.ts'
import {buildSite} from '../src/world/build/site.ts'
import {buildSession} from '../src/world/build/session.ts'
import {buildLimit} from '../src/world/build/save.js'
import {isleInbox,packIsle,readIsle,tagOf} from '../src/world/build/mail.ts'
import {shareIsles} from '../src/render/build/share.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {toSaved} from '../src/world/homestead/isle-frame.ts'
import {starterYard} from '../src/world/homes/yard.ts'

const h=homeSites[0],[WALL,TOP]=[7,10]
const at=(code,dx,dz,turn=0)=>grid(0,{code,tint:0,x:h.x-13+dx,z:h.z+4+dz,turn})
function table(home={miles:0,wood:0,decor:[]},yard=starterYard().map(()=>null)){
 const saved={text:''},world={role:0,ground:()=>0,blocked:()=>false,people:[]}
 return {home,yard,saved,s:buildSession({read:()=>saved.text,write:t=>{saved.text=t},yard:()=>yard,home:()=>home,world:()=>world})}
}
test('every step is saved, undone and redone whole',()=>{
 const {s,saved}=table()
 assert.equal(s.add([at(WALL,0,0),at(WALL,2,0),at(TOP,0,0)]).added,3)
 const built=saved.text
 assert.equal(s.move(s.pieces()[1],at(WALL,6,2,40)).error,'')
 assert.notEqual(saved.text,built)
 s.undo();assert.equal(saved.text,built);s.redo();assert.notEqual(saved.text,built)
 s.undo();s.undo();assert.equal(saved.text,'');assert.deepEqual(s.can(),{undo:false,redo:true})
 s.redo();s.redo();assert.deepEqual(s.can(),{undo:true,redo:false})
})
test('taking the wall away brings its battlement down to the ground',()=>{
 const {s}=table()
 s.add([at(WALL,0,0),at(TOP,0,0)])
 assert.ok(s.site().standing[1].y>1)
 assert.equal(s.remove(s.pieces()[0]).error,'')
 assert.equal(s.site().standing.every(p=>p.y===0),true)
})
test('a wall is carried and turned with everything it holds up',()=>{
 const {s}=table()
 s.add([at(WALL,0,0),at(WALL,0,0),at(TOP,0,0),at(WALL,8,0)])
 const up=s.site().standing[2].y
 assert.equal(s.stack(s.pieces()[0]).length,3);assert.equal(s.stack(s.pieces()[2]).length,1)
 assert.equal(s.move(s.pieces()[0],at(WALL,3,3,37)).error,'')
 const top=s.site().standing.find(p=>p.kind.name===kindOf(TOP).name)
 assert.equal(top.y,up);assert.equal(top.turn,37);assert.equal(s.moved().turn,37)
})
test('equal walls on each other are told apart by the hand',()=>{
 const {s}=table()
 s.add([at(WALL,0,0),at(WALL,0,0)])
 const [low,high]=s.site().standing
 assert.equal(s.pieceOf(high),s.pieces()[1]);assert.equal(s.pieceOf(low),s.pieces()[0]);assert.equal(s.standing(s.pieces()[1]),high)
})
test('clearing puts every ornament back in the bag, and one step brings it all back',()=>{
 const code=Array.from({length:60},(_,i)=>128+i).find(c=>kindOf(c)?.prop),{s,home,saved}=table({miles:0,wood:0,decor:[[kindOf(code).prop]]})
 s.add([at(WALL,0,0),at(TOP,0,0),at(code,4,0)]);const built=saved.text
 assert.deepEqual(home.decor,[])
 assert.equal(s.reset().error,'');assert.equal(saved.text,'');assert.deepEqual(home.decor,[[kindOf(code).prop]])
 assert.notEqual(s.reset().error,'','nothing left to clear')
 s.undo();assert.equal(saved.text,built);assert.deepEqual(home.decor,[])
})
test('a bought ornament is only ever in one place',()=>{
 const code=propCodeOf('lamp')>=0?propCodeOf('lamp'):Array.from({length:60},(_,i)=>128+i).find(c=>kindOf(c)?.prop)
 const {s,home}=table({miles:0,wood:0,decor:[[kindOf(code).prop]]})
 assert.equal(s.add([at(code,0,0)]).error,'');assert.equal(home.decor.length,0)
 assert.notEqual(s.add([at(code,3,0)]).error,'','there is no second one')
 assert.equal(s.pieces().length,1)
 s.undo();assert.equal(home.decor.length,1);assert.equal(s.pieces().length,0)
 s.redo();s.remove(s.pieces()[0]);assert.equal(home.decor.length,1)
})
test('pieces on the old yard squares become free ones and are not doubled',()=>{
 const yard=starterYard().map((v,i)=>i===0?[2,1,1]:v),{s,saved}=table({miles:0,wood:0,decor:[]},yard)
 assert.equal(s.adopt(0),true)
 assert.equal(yard[0],'bag')
 assert.ok(decode(0,saved.text).some(p=>p.code===slotCode))
 assert.equal(s.adopt(0),false)
})
test('ornaments from the village table join where they stand, the rest stay put',()=>{
 const spot=toSaved(Math.round(h.x-13),Math.round(h.z+6)),away=[2,40],home={miles:0,wood:0,decor:[['bench',spot.x,spot.z,1],['bench',...away,0],['fishtub',spot.x-4,spot.z,0],['bench',spot.x,spot.z+1,0],['light']]}
 const {s}=table(home)
 assert.equal(s.adopt(0),true)
 const [p]=s.pieces()
 assert.equal(s.pieces().length,1);assert.ok(Math.hypot(p.x-Math.round(h.x-13),p.z-Math.round(h.z+6))<.03);assert.equal(p.turn,270)
 // The bag is empty of it, and nothing was lost or doubled.
 assert.deepEqual(home.decor,[['bench',...away,0],['fishtub',spot.x-4,spot.z,0],['bench',spot.x,spot.z+1,0],['light']])
 assert.equal(s.adopt(0),false)
 s.remove(p);assert.deepEqual(home.decor.at(-1),['bench'])
})
test('the magnet sets a gate across the road and leaves the way open',()=>{
 const site=buildSite(()=>0),w={role:0,ground:()=>0,blocked:()=>false,people:[]}
 const near={code:14,tint:0,x:h.x+1.5,z:h.z+9,turn:0},gate=snap(0,site,near)
 assert.notEqual(tryPiece(site,w,near).error,'');assert.equal(tryPiece(site,w,gate).error,'')
 site.put(gate);assert.equal(site.blocked(gate.x,gate.z),false)
})
test('an island travels in parts, whole or not at all',()=>{
 const text=encode(0,Array.from({length:buildLimit},(_,i)=>at(0,(i%50)*1.5,Math.floor(i/50))))
 const mails=packIsle(text).map(m=>readIsle(JSON.parse(JSON.stringify(m)))),box=isleInbox()
 assert.ok(mails.length>1&&mails.every(m=>JSON.stringify(m).length<3400))
 for(const m of mails.slice(1))assert.equal(box(m),undefined)
 assert.equal(box(mails[0]),text)
 const bad=isleInbox();bad({...mails[0],text:'A'.repeat(mails[0].text.length)});for(const m of mails.slice(1))assert.equal(bad(m),undefined)
 for(const m of [null,{kind:'isle'},{...mails[0],part:9},{...mails[0],text:'<b>'},{kind:'isle-ask',have:7}])assert.equal(readIsle(m),undefined)
})
test('friends ask once, hear every change and keep the last picture',()=>{
 let now=1000;const hears=[],shelves=[new Map(),new Map()],seen=[[],[]],texts=[encode(0,[at(WALL,0,0)]),'']
 const make=i=>shareIsles({visits:f=>{hears[i]=f},others:()=>[{role:1-i}],visit:(to,m)=>{hears[to]?.(i,JSON.parse(JSON.stringify(m)));return true}},
  {getItem:k=>shelves[i].get(k)??null,setItem:(k,v)=>shelves[i].set(k,v)},()=>texts[i],(r,t)=>seen[i].push([r,t]),()=>now)
 const a=make(0),b=make(1)
 a.tick();b.tick()
 assert.deepEqual(seen[1],[[0,texts[0]]])
 texts[0]=encode(0,[at(WALL,0,0),at(TOP,0,0)]);a.changed();now+=2000;a.tick();now+=2000;a.tick()
 assert.deepEqual(seen[1].at(-1),[0,texts[0]]);assert.equal(seen[1].length,2)
 assert.deepEqual([...shelves[1].values()],[texts[0]])
 assert.equal(tagOf(texts[0]),tagOf(texts[0].slice()))
})
test('the fullest island reaches four friends whole, a few parts at a time',()=>{
 const full=n=>encode(0,Array.from({length:n},(_,i)=>at(0,(i%40)*.6,Math.floor(i/40)*.6))),friends=[1,2,3,4]
 let now=1000,text=full(buildLimit);const got=new Map(),most=[];let sent=0
 const ends=[0,...friends].map(i=>{const hear=[];return {hear,share:shareIsles({visits:f=>hear.push(f),others:()=>(i?[0]:friends).map(role=>({role})),
  visit:(to,m)=>{if(m.kind==='isle')sent++;ends[to].hear.forEach(f=>f(i,JSON.parse(JSON.stringify(m))));return true}},{getItem:()=>null,setItem(){}},()=>i?'':text,(role,t)=>{if(i)got.set(i,t)},()=>now)}})
 const run=steps=>{for(let k=0;k<steps;k++){now+=310;sent=0;ends[0].share.tick();most.push(sent);ends.slice(1).forEach(e=>e.share.tick())}}
 run(20);for(const i of friends)assert.equal(got.get(i),text)
 // Somebody keeps building: news still arrives, and the last word is the right one.
 for(let k=0;k<8;k++){text=full(buildLimit-1-k);ends[0].share.changed();run(4)}
 run(20);for(const i of friends)assert.equal(got.get(i),text)
 assert.ok(Math.max(...most)<=4,String(Math.max(...most)))
})
test('an island is kept through a save and a broken one is dropped',()=>{
 const build=encode(0,[at(WALL,0,0)])
 assert.equal(settlement(JSON.stringify({...settlement(null),build})).build,build)
 assert.equal(settlement(JSON.stringify({...settlement(null),build:'x'})).build,undefined)
})
