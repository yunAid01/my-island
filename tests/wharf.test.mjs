import test from 'node:test'
import assert from 'node:assert/strict'
import {harbor} from '../src/world/harbor/harbor.ts'
import {ground} from '../src/world/travel/journey.ts'
test('white quay connects beach, lighthouse terrace, ticket counter and berths',()=>{
 const {start,end,y}=harbor('home',0)
 const floor=(x,z)=>ground('home',0,x,start+z)
 // The railway crosses the head of the pier on low boards.
 let last=floor(0,-11)
 for(let z=-11;z<-2.7;z+=.1){const next=floor(0,z);assert.ok(Math.abs(next-last)<.12,'step at '+z);last=next}
 for(let z=-2.79;z<end-start-.15;z+=.1)assert.equal(floor(0,z),y)
 for(const x of [-4.5,4.5]){
  assert.equal(floor(x,12),null)
  for(let i=0;i<=10;i++){
   const u=x*i/10,expected=y+Math.max(0,Math.min(1,(-2.15-u)/3.2))*.84
   assert.ok(Math.abs(floor(u,15)-expected)<1e-9)
  }
 }
})
