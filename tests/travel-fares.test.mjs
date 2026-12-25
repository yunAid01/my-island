import test from 'node:test'
import assert from 'node:assert/strict'
import {board,homeward,outbound,quote} from '../src/world/travel-fares.ts'
import {ids} from '../src/world/terrain.ts'
test('every island and the city has a fare and the way home is cheaper',()=>{
 for(const id of [...ids.filter(i=>i!=='home'),'city'])assert.ok(outbound[id]>homeward,id)
})
test('a ticket is paid once on boarding',()=>{
 const purse={miles:40}
 assert.equal(quote('home','moon',purse).due,outbound.moon);assert.equal(purse.miles,40,'asking is free')
 assert.equal(board('home','moon',purse),outbound.moon);assert.equal(purse.miles,40-outbound.moon)
})
test('too few miles stop a trip out but never the trip home',()=>{
 const purse={miles:homeward-1}
 assert.equal(quote('home','lava',purse).short,outbound.lava-purse.miles)
 assert.equal(board('home','lava',purse),0)
 for(const from of ['lava','city'])assert.deepEqual([quote(from,'home',purse).short,quote(from,'home',purse).free,board(from,'home',purse)],[0,'kind',0])
 assert.equal(purse.miles,homeward-1)
})
test('a locked save travels free and stays untouched',()=>{
 const purse={miles:90}
 assert.equal(quote('home','city',purse,true).free,'locked');assert.equal(board('home','city',purse,true),0);assert.equal(purse.miles,90)
})

test('all destinations use the fixed 20 or 30 mile fare, homeward 10 with safe return',()=>{
 for(const id of [...ids.filter(i=>i!=='home'),'city'])assert.equal(outbound[id],id==='sky'||id==='moon'?30:20)
 assert.equal(homeward,10);const wallet={miles:30};assert.equal(board('home','sky',wallet),30);assert.equal(wallet.miles,0);assert.equal(quote('sky','home',wallet).free,'kind')
})
