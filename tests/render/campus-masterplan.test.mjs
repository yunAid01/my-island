import * as T from 'three'
import assert from 'node:assert/strict'
import test from 'node:test'
import {campusDistricts,districtPath,masterplanAvoid} from '../../src/render/campus-pilot/masterplan-layout.ts'
import {masterplanHeight,masterplanSurfaceY} from '../../src/render/campus-pilot/masterplan-terrain.ts'
import {campusHall} from '../../src/world/campus-pilot/layout.ts'
test('conceptual campus has distinct public building forms, separated footprints and finite graded terraces',()=>{
 const b=[campusHall,...campusDistricts]
 assert.ok(new Set(campusDistricts.map(p=>p.form)).size>=12)
 assert.ok(campusDistricts.length>=22&&districtPath.length>=5)
 for(let i=0;i<b.length;i++)for(let j=i+1;j<b.length;j++)
  assert.ok(Math.abs(b[i].x-b[j].x)>=(b[i].w+b[j].w)/2+.5||Math.abs(b[i].z-b[j].z)>=(b[i].d+b[j].d)/2+.5)
 for(const p of campusDistricts){
  assert.equal(masterplanAvoid(p.x,p.z),true)
  const center=masterplanHeight(p.x,p.z)
  for(const x of [-1,1])for(const z of [-1,1]){
   assert.ok(Math.abs(masterplanHeight(p.x+x*p.w/2,p.z+z*p.d/2)-center)<1e-8)
   assert.ok(Number.isFinite(masterplanSurfaceY(p.x+x*p.w/2,p.z+z*p.d/2)))
  }
 }
})
test('conceptual decorative curves stay outside the modeled public masses',()=>{
 for(const points of districtPath){
  const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)))
  for(let i=0;i<=300;i++){
   const p=curve.getPoint(i/300)
   assert.ok(!campusDistricts.some(b=>Math.abs(p.x-b.x)<b.w/2+1.5&&Math.abs(p.z-b.z)<b.d/2+1.5))
  }
 }
})
