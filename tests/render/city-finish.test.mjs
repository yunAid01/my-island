import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshStandardMaterial} from 'three'
import {kit} from '../../src/render/city/city-kit.ts'
import {finish,made} from '../../src/render/city/city-finish.ts'
test('a part says once what it is made of; the next one is plain paint again',()=>{
 const k=kit();k.as(made.asphalt).box(0x444444,0,0,0,1,1,1);k.box(0xffffff,3,0,0,1,1,1)
 const m=k.mesh('t'),a=m.geometry.getAttribute('made'),x=m.geometry.getAttribute('position'),seen={near:new Set(),far:new Set()}
 for(let i=0;i<a.count;i++)seen[x.getX(i)<1?'near':'far'].add(a.getX(i))
 assert.deepEqual([...seen.near],[made.asphalt]);assert.deepEqual([...seen.far],[made.paint])
 assert.equal(new Set(Object.values(made)).size,Object.keys(made).length)
})
test('solid and see-through finishes are separate programs',()=>{
 const a=new MeshStandardMaterial(),b=new MeshStandardMaterial();finish(a,true);finish(b,false)
 assert.notEqual(a.customProgramCacheKey(),b.customProgramCacheKey())
})
