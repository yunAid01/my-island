import {test} from 'node:test'
import assert from 'node:assert/strict'
import {gearTransaction,readSpecialty} from '../../src/app/local-specialty.ts'
import {settlement} from '../../src/world/land/settlement.ts'
import {emptyForage,logBook} from '../../src/world/nature/forage.ts'
test('actual native regional timber and mileage gate native local specialty ownership, high tiers need existing island badge',()=>{
 const p=settlement(null),g=readSpecialty(null),c={island:'deep',kind:'rod',tier:2},i=logBook.findIndex(x=>x.id==='deep')
 assert.equal(gearTransaction(p,'a',g,c),null)
 p.forage=emptyForage();p.forage.timber[i]=5;p.miles=700
 const next=gearTransaction(p,'a',g,c);assert.ok(next);assert.equal(next.resourceBefore,5);assert.equal(next.resourceAfter,4);assert.equal(next.miles,665)
 assert.equal(gearTransaction(p,'a',next.snapshot,c),null)
 const equipped=gearTransaction(p,'a',next.snapshot,c,true);assert.equal(equipped.snapshot.equipped.rod,'pilot-specialty:deep:rod:2')
 assert.equal(gearTransaction(p,'a',g,{...c,tier:10}),null);p.badges.push('deep');assert.ok(gearTransaction(p,'a',g,{...c,tier:10}))
 assert.equal(readSpecialty({...g,owned:['forged']}).owned.length,0)
})

import {choose,canCatch} from '../../src/world/fishing/catalog/fishing.ts'
test('native choose accepts bounded specialty rarity without bypassing rod or net gates',()=>{
 let rare=0,baseline=0
 for(let i=0;i<1000;i++){
  const roll=(i+.5)/1000,a=choose('deep',12,roll,0,'basic','deep'),b=choose('deep',12,roll,0,'basic','deep',undefined,.08)
  baseline+=Number(a.period==='rare');rare+=Number(b.period==='rare')
  assert.ok(canCatch(b.name,'basic','deep'))
  assert.equal(choose('deep',12,roll,0,'basic','net',undefined,.08).name,choose('deep',12,roll,0,'basic','net').name)
 }
 assert.ok(rare>baseline)
})