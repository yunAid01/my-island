import test from 'node:test'
import assert from 'node:assert/strict'
import {bagOf,breakVein,buyLamp,buyPick,emptyBag,holdPick,ores,picks,ruby,sellOre,veinCount,veinReady,veinRest,weights} from '../src/world/forge/mine.ts'
import {oreKinds,pickKinds,validMine} from '../src/world/plaza/new-town-save.js'
import {availableTool} from '../src/world/forge/equipment.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {toolGuide} from '../src/render/forge/equip-menu.ts'
import {interiors} from '../src/world/shops/shop-interiors.ts'
import {strikesBy,swingTime} from '../src/render/forge/mining.ts'
const now=1766640000000
const seeded=n=>()=>(n=Math.imul(n^n>>>15,2246822519)+0x9e3779b9|0,(n>>>0)/4294967296)
const share=(pick,lamp,swings=0)=>{const w=weights({...emptyBag(),pick,lamp,swings});return k=>w[k]/w.reduce((a,b)=>a+b)}
test('a dearer pickaxe always finds more of the rare ore, and rubies stay rare',()=>{
 assert.equal(ores.length,oreKinds);assert.equal(picks.length,pickKinds)
 for(let i=1;i<picks.length;i++){
  for(const k of [3,4,ruby])assert.ok(share(i,false)(k)>share(i-1,false)(k),picks[i].name+' '+ores[k].name)
  assert.ok(picks[i].miles>picks[i-1].miles&&picks[i].hits<=picks[i-1].hits)
 }
 assert.ok(share(0,false)(ruby)<.005);assert.ok(share(4,true)(ruby)<.025);assert.ok(share(0,true)(ruby)>share(0,false)(ruby))
 assert.ok(share(0,false,150)(ruby)>share(0,false)(ruby)*3,'a long dry spell turns')
})
test('a vein gives ore once, rests, and grows back',()=>{
 const s={miles:0},random=seeded(5)
 const found=breakVein(s,3,now,random);assert.ok(found.length>=1&&found.length<=3);assert.ok(validMine(s.mine))
 assert.equal(s.mine.ores.reduce((a,b)=>a+b),found.length)
 assert.equal(breakVein(s,3,now+1000,random),undefined);assert.equal(veinReady(s,3,now+veinRest),true);assert.ok(breakVein(s,3,now+veinRest,random))
 assert.equal(veinReady({mine:{...emptyBag(),veins:[now+9*veinRest]}},0,now),true,'a clock that was wrong never locks a vein')
 for(const i of [-1,1.5,veinCount])assert.equal(breakVein(s,i,now),undefined)
 assert.equal(interiors.mine.stands.filter(x=>x.id.startsWith('vein')).length,veinCount)
 // At most one ruby a vein, and finding one resets the dry spell.
 const lucky={miles:0};const got=breakVein(lucky,0,now,()=>.999999);assert.ok(got.filter(k=>k===ruby).length<=1);assert.equal(lucky.mine.swings,0)
})
test('the shop takes miles and ore together, keeps rubies out of the till',()=>{
 const s={miles:2000};assert.equal(buyPick(s,2),'short');assert.equal(s.mine,undefined)
 s.mine={...emptyBag(),ores:[5,6,8,0,0,2]};assert.equal(buyPick(s,2),'');assert.equal(s.miles,400);assert.deepEqual(s.mine.ores,[5,0,0,0,0,2]);assert.equal(s.mine.pick,2)
 assert.equal(buyPick(s,2),'owned');assert.equal(holdPick(s,4),false);assert.ok(holdPick(s,0));assert.equal(bagOf(s).pick,0)
 assert.equal(sellOre(s,ruby,1),0);assert.equal(sellOre(s,0,6),0);assert.equal(sellOre(s,0,5),10);assert.equal(s.miles,410);assert.ok(validMine(s.mine))
 assert.equal(buyLamp(s),'short');s.miles=900;assert.equal(buyLamp(s),'');assert.equal(buyLamp(s),'owned');assert.equal(s.miles,0)
})
test('each swing lands once, at the moment of contact',()=>{
 let before=0,last=0
 for(let age=0;age<6;age+=1/60){const t=swingTime(age),n=strikesBy(age);assert.ok(t>=.14&&t<1.5);if(n>before){assert.equal(n,before+1);assert.ok(t>=.9-1e-9&&t<.94,'strike at '+t)}before=n;last=t}
 assert.ok(before>=6);assert.ok(last>0)
})
test('everybody has the wooden pickaxe in the bag, an old save included, and it cannot be lost',()=>{
 const old=settlement(null);assert.equal(old.mine,undefined);assert.equal(availableTool('pick',old),'pick');assert.equal(toolGuide('pick',old).label,picks[0].name);assert.equal(toolGuide('pick',old).disabled,false)
 const s={miles:9000};buyPick(s,1);assert.ok(s.mine.picks.includes(0));assert.equal(toolGuide('pick',{...old,mine:s.mine}).label,picks[1].name);assert.ok(holdPick(s,0))
})
