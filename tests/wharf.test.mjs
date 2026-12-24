import test from 'node:test'
import assert from 'node:assert/strict'
import {harbor} from '../src/world/harbor.ts'
import {ground} from '../src/world/journey.ts'
test('white quay connects beach, lighthouse terrace, ticket counter and berths',()=>{
 const {start,end,y}=harbor('home',0)
 const floor=(x,z)=>ground('home',0,x,start+z)
 assert.ok(Math.abs(floor(0,-8.01)-y)<.1)
 for(let z=-8;z<end-start-.15;z+=.1)assert.equal(floor(0,z),y)
 for(const x of [-4.5,4.5]){
  assert.equal(floor(x,12),null)
  for(let i=0;i<=10;i++){
   const u=x*i/10,expected=y+Math.max(0,Math.min(1,(-2.15-u)/3.2))*.84
   assert.ok(Math.abs(floor(u,15)-expected)<1e-9)
  }
 }
})
