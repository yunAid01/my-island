import {test} from 'node:test'
import assert from 'node:assert/strict'
import {buyVehicle,isVehicle,ownsVehicle,validGarage,vehicles} from '../src/world/vehicles/garage.ts'
import {settlement} from '../src/world/land/settlement.ts'

test('a free bike works on old saves and paid vehicles persist exactly once',()=>{
 const home=settlement(null)
 assert.equal(ownsVehicle(home,'bike'),true)
 assert.equal(buyVehicle(home,'bike'),false)
 assert.equal(home.garage,undefined)
 for(const kind of ['motorbike','car','tank','dragon']){
  home.miles=vehicles[kind].price
  assert.equal(buyVehicle(home,kind),true)
  assert.equal(home.miles,0)
  assert.equal(ownsVehicle(settlement(JSON.stringify(home)),kind),true)
  home.miles=vehicles[kind].price
  assert.equal(buyVehicle(home,kind),false)
  assert.equal(home.miles,vehicles[kind].price)
 }
 assert.equal(validGarage(home.garage),true)
 assert.equal(home.garage.length,4)
})

test('invalid or unaffordable orders never debit mileage or damage other save data',()=>{
 const home=settlement(null)
 home.miles=vehicles.motorbike.price-1
 const before=structuredClone(home)
 for(const v of ['motorbike','dragon','constructor','toString','__proto__',null,1,{}]){
  assert.equal(buyVehicle(home,v),false)
  assert.deepEqual(home,before)
 }
 for(const v of [null,{},['car','car'],['bike'],['other'],['__proto__']]){
  assert.equal(validGarage(v),false)
  const restored=settlement(JSON.stringify({...home,garage:v}))
  assert.equal(restored.garage,undefined)
  assert.equal(restored.miles,before.miles)
 }
})

test('the dragon costs the most and all five rides are faster than walking',()=>{
 let cost=-1
 for(const v of ['bike','motorbike','car','tank','dragon']){
  assert.equal(isVehicle(v),true)
  const spec=vehicles[v]
  assert.ok(spec.price>cost&&spec.speed>1&&spec.radius>0)
  cost=spec.price
 }
})
