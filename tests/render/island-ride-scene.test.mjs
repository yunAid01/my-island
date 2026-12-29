import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {travelParty} from '../../src/render/island-ride/party.ts'

const who={role:()=>0,avatar:()=>undefined,wearing:()=>0,hat:()=>undefined,pets:()=>[{role:0,id:'siru',look:'base'}]}
const step=(x,moved)=>({t:1+x,dt:.05,x,y:2,z:0,yaw:Math.PI/2,moved,wave:false,clear:()=>true,floor:()=>2})
test('one figure rides the train, then walks the island with its pet',()=>{
 const party=travelParty(who),seat=new T.Group(),scene=new T.Scene()
 party.sit(seat,0,true);assert.ok(seat.children.length>0)
 scene.add(party.root);for(let x=0;x<8;x+=.25)party.walk(step(x,.25))
 const [me]=party.root.children.filter(o=>o.getObjectByName('portrait-head')&&!o.name.startsWith('travel-pet'))
 assert.ok(me,'the figure left its seat');assert.equal(me.position.x,7.75);assert.equal(me.position.y,2)
 const pet=scene.getObjectByName('travel-pet-0-siru');assert.ok(pet&&Math.abs(pet.position.x-me.position.x)<5,'the pet keeps up')
 party.release();assert.equal(party.root.parent,null)
 scene.add(party.root);party.walk(step(1,.1));party.release()
})
