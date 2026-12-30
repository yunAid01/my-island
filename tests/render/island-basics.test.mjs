import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {travelParty} from '../../src/render/island-ride/party.ts'
import {travelPetVisitors} from '../../src/world/pets/travel-pet-visitors.ts'
import {level} from '../../tools/atelier/explore/basics/basics.js'
import {hammer} from '../../tools/atelier/explore/basics/hammer.js'
import {struck} from '../../tools/atelier/explore/basics/struck.js'
import {near} from '../../tools/atelier/explore/near.js'

const person=(x,z)=>({at:{x,y:0,z},yaw:.4,body:{root:new T.Group()}})
const swing=(charge,part=()=>{})=>{
 const one=person(0,1.5),far=person(0,5),said=[],me={at:{x:0,y:0,z:0}},turned=[]
 const tool=hammer({me,people:{all:[far,one]},spin:a=>turned.push(a),words:(p,w)=>said.push([p,w])})
 tool.press(10);tool.step(10+charge);tool.release(10+charge)
 for(let t=0;t<1.2;t+=.05){tool.step(10+charge+t);one.body.root.position.set(0,0,1.5);part(one,struck(one,10+charge+t),t)}
 return {one,far,said,turned,tool}
}
test('a tap tips the nearest person over, a held swing squashes them, and both get up again',()=>{
 let lean=0,flat=1
 const tap=swing(.05,(p,hit)=>{if(hit>.9)lean=new T.Vector3(0,1,0).applyQuaternion(p.body.root.quaternion).z})
 assert.ok(lean>.7,'falls away from the hammer '+lean);assert.equal(tap.said.length,1);assert.equal(tap.said[0][0],tap.one);assert.equal(tap.far.hit,undefined);assert.deepEqual(tap.turned,[0])
 const full=swing(1.4,p=>{flat=Math.min(flat,p.body.root.scale.y)});assert.ok(flat<.4,'flat '+flat)
 for(const {one,tool} of [tap,full]){assert.equal(one.hit,null);assert.deepEqual(one.body.root.scale.toArray(),[1,1,1]);assert.equal(tool.swinging,false)}
})
test('nobody is hit from too far, or on another level',()=>{
 for(const who of [person(0,2.4),{...person(0,1),at:{x:0,y:1.2,z:1}}]){const tool=hammer({me:{at:{x:0,y:0,z:0}},people:{all:[who]},spin(){},words(){assert.fail()}});tool.press(1);assert.equal(tool.holding,false);tool.release(2);tool.step(3)}
})
test('toys that stand on the ground want level, open ground',()=>{
 const box=(w,h,d,x,y,z,tilt=0)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d));m.position.set(x,y,z);m.rotation.z=tilt;return m}
 const deck=near([box(20,1,20,0,-.5,0)]),none=near([]),at={x:0,y:0,z:0}
 assert.equal(level(at,deck,none),true);assert.equal(level({x:9.6,y:0,z:0},deck,none),false,'an edge')
 assert.equal(level(at,deck,near([box(.2,3,8,1,1.5,0)])),false,'a wall');assert.equal(level({x:0,y:.5,z:0},near([box(20,1,20,0,0,0,.3)]),none),false,'a slope')
})
test('a carried pet stays in its owner’s arms and walks again once put down',()=>{
 const party=travelParty({role:()=>0,avatar:()=>undefined,wearing:()=>0,hat:()=>undefined,pets:()=>pals}),pals=travelPetVisitors({role:0}),{basics}=party
 const step=(t,x,carry)=>party.walk({t,dt:.05,x,y:3,z:0,yaw:Math.PI/2,moved:.1,wave:false,act:{game:'',age:0,carry},clear:()=>true,floor:()=>3})
 for(let i=0;i<40;i++)step(i*.05,i*.1,-1)
 const pick=basics.closest();assert.ok(pick?.name)
 const pet=party.root.children.find(o=>o.name.startsWith('travel-pet-')&&o.position.distanceTo(new T.Vector3(3.9,3,0))<3.4)
 step(2,4,pick.slot);const held=party.root.children.filter(o=>o.name.startsWith('travel-pet-')&&Math.abs(o.position.y-3.39)<.05);assert.ok(pet);assert.equal(held.length,1);assert.ok(Math.abs(held[0].position.x-4.59)<1e-6)
 assert.equal(held[0].getObjectByName('contact-shade').visible,false)
 step(2.05,4.1,-1);assert.equal(held[0].position.y,3);assert.equal(held[0].getObjectByName('contact-shade').visible,true);assert.ok(held[0].position.x<4)
})
