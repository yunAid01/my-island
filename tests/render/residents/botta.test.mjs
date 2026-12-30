import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3,Box3} from 'three'
import {botta} from '../../../src/render/residents/botta/botta.ts'
import {ground} from '../../../src/world/travel/journey.ts'
import {settle} from '../../../src/world/talk/community.ts'
import {depthAt} from '../../../src/world/land/basins.ts'
import {route} from '../../../src/world/land/footpath.ts'

test('four distinct visiting guests share a single food shoot near the home garden',()=>{
 const scene=new Scene(),shoot=botta(scene)
 const set=scene.getObjectByName('botta')
 assert.equal(set.visible,false)
 const p=new Vector3(shoot.spot.x,0,shoot.spot.z)
 assert.equal(shoot.tick(p,false),undefined)
 assert.equal(shoot.tick(p,true).label,'유튜버 보따 · 인사하기')
 assert.equal(set.visible,true)
 const sizes=new Set()
 for(const name of ['chicken','toast','spoon','peace']){
  const head=set.getObjectByName('botta-'+name)
  const bounds=new Box3().setFromObject(head)
  const size=bounds.getSize(new Vector3())
  assert.ok(size.x>1&&size.y>.9)
  sizes.add(size.x.toFixed(3))
 }
 assert.equal(sizes.size,4)
 let draws=0
 set.traverse(obj=>{if(obj.isMesh)draws++})
 assert.ok(draws<=8)
 assert.equal(shoot.tick(new Vector3(100,0,100),true),undefined)
 assert.equal(set.visible,false)
 shoot.tick(p,true)
 shoot.tick(p,false)
 assert.equal(set.visible,false)
 assert.equal(shoot.open(),false)
})

test('the table has a dry footprint and guests can walk to either side of its front',()=>{
 const {point,spot,blocked}=botta(new Scene())
 const houses=settle('home',0).residents
 assert.equal(blocked(point.x,point.z),true)
 for(let x=-3;x<=3;x+=.5)for(let z=-1;z<2;z+=.5){
  assert.ok(Math.abs(ground('home',0,point.x+x,point.z+z))<1e-4)
  assert.equal(depthAt('home',point.x+x,point.z+z),undefined)
 }
 const pass=(x,z)=>!blocked(x,z)&&ground('home',0,x,z)!==null&&
  !houses.some(h=>Math.abs(h.x-x)<2.04&&Math.abs(h.z-1.45-z)<1.86)
 for(const dx of [-1.26,0,1.26]){
  const end={x:spot.x+dx,z:spot.z}
  assert.ok(pass(end.x,end.z))
  assert.ok(route({x:0,z:2},end,pass).length)
 }
})
