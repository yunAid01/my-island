import test from 'node:test'
import assert from 'node:assert/strict'
import {petFreedom} from '../../src/render/pet-home/freedom.ts'
import {islandStorage} from '../../src/render/online/island-storage.ts'
import {rosters} from '../../src/world/pets/pet-looks.ts'

const kept=new Map();globalThis.localStorage??={getItem:k=>kept.get(k)??null,setItem:(k,v)=>kept.set(k,v),removeItem:k=>kept.delete(k)}
const teams=()=>{const roots={};return {walk(){},friends:seat=>rosters[seat],model:(seat,id)=>({root:roots[seat+id]??={visible:true}})}}
const shown=(t,seat)=>rosters[seat].filter(id=>t.model(seat,id).root.visible)
test('the choice hides only the pets that stay, and is there again after a reload',()=>{
 const t=teams(),f=petFreedom(t,true,0);f.choose(0,['tiger','curl'])
 assert.ok(!shown(t,0).includes('tiger')&&shown(t,0).includes('boksul'))
 assert.deepEqual(f.packet(0).stay,['tiger','curl']);assert.ok(f.since(0)>1.6e9)
 const again=teams(),g=petFreedom(again,true,0);assert.deepEqual(shown(again,0),shown(t,0));assert.deepEqual(g.packet(0),f.packet(0))
 const since=f.since(0);f.choose(0,['tiger']);assert.equal(f.since(0),since)
})
test('a pet fetched from the kindergarten goes back to where it was before',()=>{
 const t=teams(),f=petFreedom(t,true,0);f.choose(0,['tiger'])
 f.enrol(0,['tiger']);assert.deepEqual(f.sorted(0).school,['tiger']);assert.ok(!f.holds(t.model(0,'tiger').root))
 f.choose(0,[]);f.enrol(0,[]);assert.ok(f.sorted(0).home.includes('tiger'))
})
test('pets let loose before there was a choice all stay at the house',()=>{
 kept.clear();islandStorage.setItem('kkuik.petlife.v1.1','1800000000')
 const t=teams();petFreedom(t,true,1);assert.deepEqual(shown(t,1),[])
})
test('the other seat follows what the friend says',()=>{
 kept.clear();const t=teams(),f=petFreedom(t,true,0)
 f.observe({loose:1_800_000_000,stay:['wawa']});assert.ok(!shown(t,1).includes('wawa')&&shown(t,1).includes('park'))
 f.observe({stay:[]});assert.ok(shown(t,1).includes('wawa'));f.choose(1,['wawa']);assert.ok(shown(t,1).includes('wawa'))
})
