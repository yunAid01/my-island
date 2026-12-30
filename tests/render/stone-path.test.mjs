import test from 'node:test'
import assert from 'node:assert/strict'
import {kerbs,layPath,pathField,slab,soften} from '../../src/render/stone-path/stone-path.ts'

const area=({at,index})=>{
 let sum=0
 for(let i=0;i<index.length;i+=3){
  const [a,b,c]=[at[index[i]],at[index[i+1]],at[index[i+2]]]
  const up=(b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])
  assert.ok(up>-1e-6,'stones face the sky')
  sum+=up/2
 }
 return sum
}
test('crossing lanes become one outline without stacked stones or cut corners',()=>{
 const field=pathField([{line:[[-10,0],[10,0]],half:1},{line:[[0,-10],[0,10]],half:1}])
 const paving=layPath(field,{x0:-12,x1:12,z0:-12,z1:12},.4)
 assert.equal(paving.loops.length,1)
 const covered=area(paving)
 // Two 20 x 2 m lanes with round ends, minus the shared crossing, plus fillets.
 assert.ok(covered>82&&covered<84,'area '+covered)
 assert.ok(field(1.1,1.1)<0,'the inner corner is rounded')
 assert.ok(field(2.6,2.6)>0)
 const edge=kerbs(paving.loops,.6)
 const total=edge.reduce((n,k)=>n+k.length,0)
 assert.ok(total>80&&total<85,'rim '+total)
 for(const k of edge)assert.ok(Math.abs(field(k.x,k.z))<.06)
})
test('a slab has rounded corners, and turns are softened between their legs',()=>{
 const f=slab(0,0,5,3,1)
 assert.ok(f(4.9,0)<0&&f(5.1,0)>0&&f(4.9,2.9)>0)
 const line=soften([[0,0],[5,0],[5,5]],1.5)
 assert.deepEqual(line[0],[0,0]);assert.deepEqual(line.at(-1),[5,5])
 assert.ok(!line.some(([x,z])=>x===5&&z===0))
})
test('a lane that runs off the grid keeps the kerb on both of its sides',()=>{
 for(const line of [[[0,-9],[0,9]],[[0,9],[0,-9]]]){
  const {loops}=layPath(pathField([{line,half:1}]),{x0:-3,x1:3,z0:-12,z1:4},.4)
  const edge=kerbs(loops,.6),side=s=>edge.filter(k=>k.x*s>.9).reduce((n,k)=>n+k.length,0)
  assert.ok(side(1)>12&&side(-1)>12,side(1)+' / '+side(-1))
 }
})
