import {test} from 'node:test'
import assert from 'node:assert/strict'
import {garage} from '../../src/render/vehicles/garage.ts'

function setup(t){
 const panel={open:false,setAttribute(){},querySelector(){return {focus(){}}},close(){this.open=false},showModal(){this.open=true}}
 const off={hidden:true,setAttribute(){}}
 const original=globalThis.document
 globalThis.document={createElement:tag=>tag==='dialog'?panel:off,body:{append(){}},querySelector:()=>({append(){}})}
 t.after(()=>{if(original)globalThis.document=original;else delete globalThis.document})
 const home={miles:9000},ctx={seat:0,saves:0,blocked:false,locked:false}
 const rides=garage({active:()=>ctx.seat,state:()=>home,save:()=>ctx.saves++,reset(){},notice(){},
  locked:()=>ctx.locked,canMount:()=>!ctx.blocked})
 function click(dataset){panel.onclick({target:{closest:()=>({dataset})}})}
 return {panel,rides,home,ctx,click,off}
}

test('purchase requires an explicit confirmation and rechecks the wallet and lock',t=>{
 const {panel,rides,home,ctx,click}=setup(t)
 rides.show()
 click({vehicle:'dragon'})
 assert.match(panel.innerHTML,/data-confirm="dragon"/)
 click({cancel:''})
 click({confirm:'dragon'})
 assert.equal(home.miles,9000)
 click({vehicle:'dragon'})
 ctx.locked=true
 click({confirm:'dragon'})
 assert.equal(home.miles,9000)
 ctx.locked=false
 rides.show()
 click({vehicle:'dragon'})
 home.miles=0
 click({confirm:'dragon'})
 assert.equal(ctx.saves,0)
 home.miles=9000
 rides.show()
 click({vehicle:'dragon'})
 click({confirm:'dragon'})
 click({confirm:'dragon'})
 assert.equal(ctx.saves,1)
 assert.equal(home.miles,1500)
 assert.equal(rides.current(),'dragon')
 assert.equal(rides.open(),false)
})

test('two local riders swap or dismount independently and cannot mount in a blocked spot',t=>{
 const {ctx,rides,click,home}=setup(t)
 home.garage=['car']
 rides.toggle()
 assert.equal(rides.current(),'bike')
 ctx.seat=1
 rides.show()
 click({vehicle:'car'})
 assert.equal(rides.current(),'car')
 assert.equal(rides.current(0),'bike')
 rides.show()
 click({vehicle:'bike'})
 assert.equal(rides.current(),'bike')
 rides.show()
 click({vehicle:'bike'})
 assert.equal(rides.current(),undefined)
 ctx.blocked=true
 rides.toggle()
 assert.equal(rides.current(),undefined)
 ctx.blocked=false
 rides.toggle()
 assert.equal(rides.current(),'bike')
 rides.dismount(0)
 assert.equal(rides.current(0),undefined)
 assert.equal(rides.current(1),'bike')
 assert.equal(ctx.saves,0)
})

test('mounted HUD button dismounts the active player on touch or click without affecting the other seat',t=>{
 const {ctx,rides,off}=setup(t)
 assert.ok(off.hidden)
 rides.toggle();assert.equal(off.hidden,false)
 ctx.seat=1;assert.equal(rides.current(),undefined);assert.ok(off.hidden)
 rides.toggle();assert.equal(off.hidden,false)
 off.onclick();assert.ok(off.hidden)
 assert.equal(rides.current(0),'bike')
 ctx.seat=0;assert.equal(rides.current(),'bike');assert.equal(off.hidden,false)
 off.onclick();assert.ok(off.hidden)
 assert.equal(rides.current(),undefined);assert.equal(ctx.saves,0)
})

test('native garage filters owned vehicles without modifying player inventory',t=>{
 const {panel,rides,home,click,ctx}=setup(t)
 home.garage=['car'];rides.show();assert.match(panel.innerHTML,/3D 디자인 15종/)
 click({mode:'owned'})
 assert.match(panel.innerHTML,/data-vehicle="bike"/);assert.match(panel.innerHTML,/data-vehicle="car"/)
 assert.doesNotMatch(panel.innerHTML,/data-vehicle="dragon"/)
 click({mode:'shop'});assert.match(panel.innerHTML,/data-vehicle="dragon"/)
 assert.deepEqual(home.garage,['car']);assert.equal(ctx.saves,0)
})