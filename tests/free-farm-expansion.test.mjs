import {strict as assert} from 'node:assert'
import {test} from 'node:test'
import {settlement} from '../src/world/land/settlement.ts'
import {tendFree,freeJoin,connectedField,freeExpansionPlan,expandFree,fieldExpansionCost} from '../src/world/farming/free-farm.ts'
import {validFreePlots} from '../src/world/farming/free-farm-save.js'
import {validProfile} from '../server/profile-state.js'
const anchor={x:-30,z:-42}
function field(){
 const s=settlement(null);s.miles=250;s.seeds=[3,0,0,0];s.can=true
 assert(tendFree(s,'home',0,anchor,'dig',0,1000))
 assert(tendFree(s,'home',0,anchor,'plant',0,1000))
 assert(tendFree(s,'home',0,anchor,'water',0,2000))
 return s
}
test('expansion of a small field appends the entire connected outer row and preserves its crops and old save format',()=>{
 const s=field(),old=structuredClone(s.freePlots[0]),legacy=structuredClone(s.plots)
 const east=freeExpansionPlan(s,'home',0,anchor,'east')
 assert.deepEqual(east,{cells:[{x:-27,z:-42}],cost:fieldExpansionCost})
 assert(expandFree(s,'home',0,anchor,'east',undefined,east))
 const south=freeExpansionPlan(s,'home',0,anchor,'south')
 assert.deepEqual(south,{cells:[{x:-30,z:-39},{x:-27,z:-39}],cost:2*fieldExpansionCost})
 assert(expandFree(s,'home',0,anchor,'south',undefined,south))
 assert.equal(s.miles,250-3*fieldExpansionCost)
 assert.deepEqual(s.freePlots[0],old)
 assert.deepEqual(s.freePlots.slice(1).map(p=>p.crop),[-1,-1,-1])
 assert.equal(connectedField(s,'home',0,anchor).length,4)
 assert.deepEqual(s.plots,legacy)
 assert(validFreePlots(s.freePlots))
 assert(validProfile({version:1,role:0,home:s,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1.6,yaw:0}},0))
 assert.deepEqual(settlement(JSON.stringify(s)).freePlots,s.freePlots)
})
test('any blocked destination or seam, changed quote, low mileage or malformed selection leaves the entire batch untouched',()=>{
 const s=field();assert(expandFree(s,'home',0,anchor,'east'))
 const plan=freeExpansionPlan(s,'home',0,anchor,'south')
 const original=structuredClone(s)
 assert(!expandFree(s,'home',0,anchor,'south',(x,z)=>x===-27&&z===-39))
 assert.deepEqual(s,original)
 assert(!expandFree(s,'home',0,anchor,'south',(x,z)=>x===-30&&z===-41))
 assert.deepEqual(s,original)
 assert(!freeJoin('home',0,anchor,{x:-30,z:-39},(x,z)=>x===-30&&z===-41))
 assert(!expandFree(s,'home',0,anchor,'south',undefined,{...plan,cost:100}))
 assert(!expandFree(s,'home',0,anchor,'south',undefined,{...plan,cells:[plan.cells[1],plan.cells[0]]}))
 assert(!expandFree(s,'home',0,{x:0,z:0},'east'))
 assert(!expandFree(s,'home',0,anchor,'__proto__'))
 assert(!expandFree(s,'home',0,anchor,'southeast'))
 assert.deepEqual(s,original)
 s.miles=plan.cost-1
 const poor=structuredClone(s)
 assert(!expandFree(s,'home',0,anchor,'south'))
 assert.deepEqual(s,poor)
})
test('region and overall limits cannot be bypassed by row expansion',()=>{
 const s=field(),other=structuredClone(s.freePlots[0])
 for(let i=1;i<12;i++)s.freePlots.push({...other,x:-36+i*3,z:-60,crop:-1,watered:-1})
 assert(!expandFree(s,'home',0,anchor,'east'))
 assert.equal(s.freePlots.length,12)
 s.freePlots=[other]
 for(let i=0;i<47;i++)s.freePlots.push({...other,region:['ice','lava','sky','moon'][Math.floor(i/12)],x:-150+(i%12)*3,z:150,crop:-1,watered:-1})
 assert(!expandFree(s,'home',0,anchor,'east'))
 assert.equal(s.freePlots.length,48)
})
