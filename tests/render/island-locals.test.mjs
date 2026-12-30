import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {islandLocals} from '../../src/render/island-ride/locals.ts'
import {near} from '../../tools/atelier/explore/near.js'
import {company} from '../../tools/atelier/explore/locals.js'

// Tools somebody is not holding stay hidden on their back; only what shows counts.
const height=root=>{const box=new T.Box3();root.updateMatrixWorld(true);root.traverseVisible(o=>{if(o.isMesh)box.union(new T.Box3().setFromBufferAttribute(o.geometry.getAttribute('position')).applyMatrix4(o.matrixWorld))});return box.max.y}
test('everybody can be drawn at a believable height, moves, and is let go again',()=>{
 for(const isle of ['dankook','kkuber-land','future-city']){
  const all=islandLocals(isle,0),scene=new T.Scene()
  for(const p of all.people){
   const {root,move}=p.figure();scene.add(root)
   for(let i=0;i<20;i++)move({t:i*.05,dt:.05,speed:i>9?p.pace:0,greet:i<4,speaking:i>4&&i<8})
   const tall=height(root);assert.ok(tall>1.2&&tall<2.7,p.name+' '+tall.toFixed(2))
   assert.equal(p.figure().root,root)
  }
  assert.equal(scene.children.length,all.people.length);all.release();assert.equal(scene.children.length,0)
 }
})
test('they stand on open ground, stroll near home, make room and turn to whoever talks to them',t=>{
 globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})};t.after(()=>{delete globalThis.document})
 const deck=new T.Mesh(new T.BoxGeometry(80,1,80)),floor=near([deck]),scene=new T.Scene()
 const person=(name,at)=>({name,at,roam:6,pace:1.35,figure(){const root=new T.Group();return {root,move(m){this.last=m}}}})
 const people=company({scene,list:[person('a',[0,0]),person('b',[.5,0]),person('far',[900,0])],floor,solid:floor,sea:-5}),[a,b,far]=people.all,me={x:0,y:.5,z:20}
 for(let i=0;i<2400;i++)people.step(.05,i*.05,me,false)
 assert.ok(Math.hypot(a.home.x-b.home.x,a.home.z-b.home.z)>2.6);assert.equal(far.body,null,'not built before anyone is near')
 for(const p of [a,b])assert.ok(Math.hypot(p.at.x-p.home.x,p.at.z-p.home.z)<=6.5&&p.at.y===.5)
 const away=Math.sign(a.at.x-b.at.x)||1;Object.assign(me,{x:a.at.x+away*2,z:a.at.z});assert.equal(people.step(.05,200,me,false),a)
 people.talk(a);for(let i=0;i<60;i++)people.step(.05,200+i*.05,me,true)
 assert.ok(Math.sin(a.yaw)*away>.99,'faces the player');assert.ok(a.body.last.speaking)
 // Strolls are random: the other one may have stopped close by and would push back.
 b.at.x=a.at.x-5
 const at={x:a.at.x+.2,y:.5,z:a.at.z};people.beside(at);assert.ok(Math.hypot(at.x-a.at.x,at.z-a.at.z)>.9)
})

test('stepping away from a second island resident cannot push you back into the first',t=>{
 globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
 t.after(()=>{delete globalThis.document})
 const floor=near([new T.Mesh(new T.BoxGeometry(80,1,80))])
 const people=company({scene:new T.Scene(),list:[{at:[0,0]},{at:[1.5,0]}],floor,solid:floor,sea:-5})
 for(const p of people.all){p.at={x:p.x,y:.5,z:0};p.body={root:{visible:true}}}
 const at={x:.2,y:.5,z:0}
 people.beside(at)
 for(const p of people.all)assert.ok(Math.hypot(at.x-p.at.x,at.z-p.at.z)>=1.049)
})
