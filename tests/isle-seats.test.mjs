import test from 'node:test'
import assert from 'node:assert/strict'
import {homeSites} from '../src/world/homestead/sites.ts'
import {grid} from '../src/world/build/pieces.ts'
import {kindOf} from '../src/world/build/kinds.ts'
import {buildSite} from '../src/world/build/site.ts'
import {laySites,looseSeats,siteSeats} from '../src/world/build/lay.ts'
import {builtSeatAt,layPlaces} from '../src/world/build/places.ts'
import {tryPiece} from '../src/world/build/rules.ts'

const h=homeSites[0],world={role:0,ground:()=>0,blocked:()=>false,people:[]}
const code=label=>[...Array(200).keys()].find(c=>kindOf(c)?.seats?.some(s=>s.label===label))
const [BENCH,TABLE,CRATE]=['벤치에 앉기','찻상에 앉기','상자에 걸터앉기'].map(code)
const at=(code,dx,dz,turn=0)=>grid(0,{code,tint:0,x:h.x-13+dx,z:h.z+4+dz,turn})
const put=(site,p)=>{const r=tryPiece(site,world,p);assert.equal(r.error,'');site.put(p)}
test.afterEach(()=>layPlaces(undefined,[]))

test('benches and tea tables seat two and a crate one, whichever way they are turned',()=>{
 for(const [code,count] of [[BENCH,2],[TABLE,2],[CRATE,1]])for(const turn of [0,45,200]){
  const site=buildSite(()=>0);put(site,at(code,0,0,turn))
  const seats=siteSeats(site);assert.equal(seats.length,count)
  laySites([site])
  for(const s of seats)assert.equal(builtSeatAt(s),builtSeatAt({...s}),'a friend there is seen as sitting')
  for(const s of seats)assert.equal(builtSeatAt(s).label,s.label)
 }
})

test('walking past a tea table is not sitting at it, and a pile of crates is no seat',()=>{
 const site=buildSite(()=>0);put(site,at(TABLE,0,0));laySites([site])
 const [s]=siteSeats(site)
 assert.equal(builtSeatAt({x:s.x+.2,y:0,z:s.z}),undefined)
 const stack=buildSite(()=>0);put(stack,at(CRATE,0,0));put(stack,at(CRATE,0,0))
 assert.equal(siteSeats(stack).length,0)
})

test('benches set out with the older table can be used, its tea tables not',()=>{
 assert.equal(looseSeats('bench',3,0,4,90).length,2)
 assert.equal(looseSeats('table',3,0,4,0).length,0)
})
