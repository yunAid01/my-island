import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {dice,habits,nextAct} from '../src/world/zoo/habits.ts'
import {zooAnimals,zooOpen,zooPond,zooSite} from '../src/world/park/park-zones.ts'
import {kinds} from '../src/render/zoo/kinds/index.ts'
import {beast} from '../src/render/zoo/beast.ts'
import {herd,mixed} from '../src/render/zoo/herd.ts'
import {pelt} from '../src/render/zoo/skin.ts'

const flat={ground:()=>0,open:()=>true},skin=(look)=>({geometry:pelt(kinds[look](),2.6).geometry,material:new T.MeshStandardMaterial()})

test('every animal picks things from its own day and never does the same twice in a row',()=>{
 for(const kind of Object.keys(habits)){
  const roll=dice(5);let last='stand'
  for(let i=0;i<60;i++){const {act,time}=nextAct(kind,last,roll);assert.ok(habits[kind].turns.some(t=>t[0]===act));if(habits[kind].turns.length>1)assert.notEqual(act,last);assert.ok(time>=0);last=act}
 }
})
test('a foot on the ground stays where it was put while the animal walks and runs',()=>{
 for(const look of ['zebra','elephant','flamingo'])for(const run of [false,true]){
  const plan=kinds[look](),b=beast(plan,skin(look),{x:0,z:0,yaw:0,size:1},flat,1);b.go(2,30,run)
  const was=b.feet.steps.map(f=>({x:f.at.x,z:f.at.z,down:f.u>=1}));let steps=0
  for(let i=0;i<240;i++){
   b.step(1/30,i/30,null)
   b.feet.steps.forEach((f,k)=>{const down=f.u>=1;if(down&&was[k].down)assert.ok(Math.hypot(f.at.x-was[k].x,f.at.z-was[k].z)<1e-6,look+' slides');if(down&&!was[k].down)steps++;was[k]={x:f.at.x,z:f.at.z,down}})
  }
  assert.ok(b.body.z>2,look+' gets somewhere');assert.ok(steps>6,look+' takes steps')
 }
})
test('animals of the park zoo stay inside the fence, off the pond and out of each other',()=>{
 for(const a of zooAnimals){assert.equal(zooPond(a.x,a.z),false);assert.ok(zooOpen(a.x,a.z,a.x+.01,a.z,.3,1),a.kind+' starts on free ground')}
 assert.equal(zooOpen(zooSite.x,zooSite.z,zooSite.x+20,zooSite.z,.3,1),false)
 const zoo=herd(zooAnimals.map(a=>({...a,yard:{ground:()=>0,roam:3.4,open:(a0,b0,a1,b1,w)=>zooOpen(a0,b0,a1,b1,w,1.1,a.kind==='giraffe'?.8:0)}})),{near:45,most:4}),eye=new T.Vector3(-49,4,12);let moved=0
 for(let i=0;i<2400;i++){
  zoo.step(.1,i*.1,eye,null)
  for(const a of zoo.all){
   if(a.near&&a.live.body.speed>.1)moved++
   assert.ok(Math.abs(a.x-zooSite.x)<zooSite.hx-.3&&Math.abs(a.z-zooSite.z)<zooSite.hz-.3,a.look+' left the paddock')
   if(a.look==='giraffe')assert.ok(Math.hypot(a.x-zooSite.x+3.2,a.z-zooSite.z+.8)>1,'the giraffe walks through its tree')
   for(const o of zoo.all)if(o!==a)assert.ok(Math.hypot(a.x-o.x,a.z-o.z)>.9,a.look+' and '+o.look+' overlap')
  }
 }
 assert.ok(moved>200,'they do walk about: '+moved)
})
test('only the animals near the eye move, up to the limit, and each kind has its young, does and lionesses',()=>{
 const list=mixed(Array.from({length:40},(_,i)=>({kind:i%2?'deer':'lion',x:i*5,z:0,yaw:0,yard:flat}))),zoo=herd(list,{near:60,most:6}),eye=new T.Vector3()
 assert.ok(list.some(a=>a.look==='doe')&&list.some(a=>a.look==='lioness')&&list.some(a=>a.young))
 for(let i=0;i<400&&zoo.count().moving<6;i++)zoo.step(.1,i*.1,eye,null)
 assert.equal(zoo.count().moving,6)
 eye.set(1e4,0,0);for(let i=0;i<10;i++)zoo.step(.1,50+i*.1,eye,null)
 assert.equal(zoo.count().moving,0)
})
