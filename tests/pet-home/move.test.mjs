import test from 'node:test'
import assert from 'node:assert/strict'
import {heavy,kindOf,petHouseCode,tints} from '../../src/world/build/kinds.ts'
import {decode,encode,grid} from '../../src/world/build/pieces.ts'
import {buildSession} from '../../src/world/build/session.ts'
import {inStock,stock} from '../../src/world/build/stock.ts'
import {starterYard} from '../../src/world/homes/yard.ts'
import {capeTreeBlocked} from '../../src/world/homestead/cape-trees.ts'
import {homeSites,homeSolid} from '../../src/world/homestead/sites.ts'
import {onFloor,petHouseSolid,petSpot} from '../../src/world/pet-home/spot.ts'
import {walkingGround} from '../../src/world/travel/journey.ts'

const ground=(x,z)=>walkingGround('home',0,x,z),blocked=(x,z)=>homeSolid(x,z)||capeTreeBlocked(x,z)
function table(role=0,text='',petSpotOf=()=>petSpot(role,ground,blocked)){
 const saved={text},home={miles:0,wood:0,decor:[]},yard=starterYard().map(()=>null)
 return {saved,home,yard,s:buildSession({read:()=>saved.text,write:t=>{saved.text=t},yard:()=>yard,home:()=>home,world:()=>({role,ground,blocked,people:[],petSpot:petSpotOf})})}
}
const house=s=>s.site().standing.find(p=>p.kind.pet)

test('the pet house stands wall to wall with the home on every islet',()=>{
 for(const role of [0,1,2,3]){const h=homeSites[role],s=petSpot(role,ground,blocked);assert.ok(Math.abs(s.x-h.x)<8.6&&Math.abs(s.z-h.z)<3,'islet '+role)}
})
test('opening the table takes it in hand where it stands, once',()=>{
 for(const role of [0,1,2,3]){
  const {s}=table(role),spot=petSpot(role,ground,blocked);assert.ok(s.adopt(0),'islet '+role);s.adopt(0)
  assert.equal(s.pieces().length,1);assert.ok(Math.hypot(house(s).x-spot.x,house(s).z-spot.z)<.06)
 }
 const {s}=table(0,'',()=>undefined);assert.ok(!s.adopt(0));assert.equal(s.pieces().length,0)
})
test('its owner moves it, and only its own old place opens up',()=>{
 const {s,saved}=table();s.adopt(0)
 const p=s.pieces()[0],to=grid(0,{...p,x:p.x-3,z:p.z-.6,turn:30})
 assert.equal(s.move(p,to).error,'')
 const [kept]=decode(0,saved.text);assert.deepEqual([kept.code,kept.turn],[petHouseCode,30]);assert.ok(Math.hypot(kept.x-to.x,kept.z-to.z)<.01)
 assert.notEqual(s.move(s.pieces()[0],grid(0,{...to,x:homeSites[0].x,z:homeSites[0].z})).error,'','not into the home')
 assert.notEqual(s.add([grid(0,{code:7,tint:0,x:to.x,z:to.z,turn:0})]).error,'','nothing is built into it')
})
test('there is one, free of charge, and it comes back after being put away',()=>{
 const {s,saved,home,yard}=table();s.adopt(0);const p=s.pieces()[0]
 assert.ok(!inStock(home,yard,s.pieces(),petHouseCode));assert.equal(stock(home,yard,s.pieces())[0].count,0,'listed, to be found and moved');assert.notEqual(s.add([{...p,x:p.x-7}]).error,'')
 assert.equal(s.remove(p).error,'');assert.equal(saved.text,'');assert.ok(stock(home,yard,s.pieces()).some(i=>i.code===petHouseCode&&i.count===1))
 assert.equal(s.add([p]).error,'');assert.deepEqual([home.miles,home.wood],[0,0])
 assert.equal(decode(0,encode(0,[p,{...p,x:p.x-7}])).length,1);assert.ok(petHouseCode*tints.length<4096)
})
test('its walls as a built piece are those of the house itself',()=>{
 const {s}=table();s.adopt(0);const h=house(s),spot={x:h.x,z:h.z,angle:h.turn*Math.PI/180};assert.ok(heavy(kindOf(petHouseCode)))
 for(let u=-3.6;u<3.6;u+=.2)for(let v=-2.4;v<3.6;v+=.2){const p=onFloor(spot,u,v);if(s.site().blocked(p.x,p.z,.24))assert.ok(petHouseSolid(spot,p.x,p.z));if(petHouseSolid(spot,p.x,p.z,.2))assert.ok(s.site().blocked(p.x,p.z,.34),u.toFixed(1)+' '+v.toFixed(1))}
})
