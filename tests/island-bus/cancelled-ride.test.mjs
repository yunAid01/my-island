import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {setWestStationLayout} from '../../src/world/city/city.ts'
import {bayDriver} from '../../src/world/island-bus/lines/stops.ts'
import {busRide} from '../../src/render/island-bus/ride.ts'
setWestStationLayout(true)
// Just enough page for the driver's question: every button it makes is kept.
function page(t){
 const buttons=[],context=new Proxy({measureText:()=>({width:10})},{get:(o,k)=>o[k]??(()=>context),set:()=>true})
 const element=()=>{const e={dataset:{},style:{},open:false,setAttribute(){},addEventListener(){},append(){},getContext:()=>context,close(){e.open=false},showModal(){e.open=true},querySelector:()=>element(),querySelectorAll:()=>[element()]};return e}
 const before=globalThis.document
 globalThis.document={createElement:tag=>{const e=element();if(tag==='button')buttons.push(e);return e},getElementById:()=>null,body:element(),fonts:{check:()=>true,load:async()=>[]}}
 t.after(()=>{globalThis.document=before})
 return buttons
}
test('a ride broken off in the door leaves the buses free to be taken again',t=>{
 const buttons=page(t),ride=busRide(new T.Group(),()=>{}),root=new T.Group(),at=bayDriver(0)
 root.position.set(at.x,at.y,at.z)
 const me={root,restPose(){},animate(){}},go=(t,free=true)=>ride.carry({players:[me],active:0,role:0,live:false,free,t}),ask=()=>ride.nearby(at.x,at.z,()=>{})
 go(.1);assert.match(ask().label,/기사님/)
 ask().run();buttons[0].onclick();go(.2)
 assert.ok(ride.riding()&&!ride.aboard(),'on the way in')
 assert.equal(ask(),undefined)
 go(.3,false)
 assert.equal(ride.riding(),false)
 assert.ok(ask(),'somebody answers again')
})
