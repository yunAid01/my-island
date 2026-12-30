import test from 'node:test'
import assert from 'node:assert/strict'
import {basins,depthAt,ratio} from '../src/world/land/basins.ts'
import {districtPlots,districtGrade} from '../src/world/harbor/harbor-district.ts'
import {drySoil,homePath,habitatPlacement} from '../src/world/plaza/placement.ts'

test('basin bounding prune preserves the exact rim for every basin',()=>{
 for(const b of basins)for(let a=0;a<Math.PI*2;a+=.014)for(const scale of [.85,.99,1,1.05,1.15,1.8]){
  const x=b.x+Math.sin(a)*b.r*b.stretch*scale,z=b.z+Math.cos(a)*b.r*scale
  assert.equal(depthAt(b.id,x,z),basins.find(other=>other.id===b.id&&ratio(other,x,z)<1))
 }
})
test('district grade pruning preserves smooth grading including transition edges',()=>{
 for(const {p,w,d0,d1} of districtPlots)for(let x=p.x-w-2;x<=p.x+w+2;x+=.39)for(let z=p.z+d0-2;z<=p.z+d1+2;z+=.31){
  let influence=0
  for(const {p,w,d0,d1} of districtPlots){
   const edge=Math.hypot(Math.max(0,Math.abs(x-p.x)-w),Math.max(0,p.z+d0-z,z-p.z-d1))
   const t=Math.max(0,Math.min(1,1-edge/1.5));influence=Math.max(influence,t*t*(3-2*t))
  }
  assert.equal(districtGrade(x,z),influence)
 }
})
test('habitat predicate order does not affect the accepted coordinates',()=>{
 for(const id of ['home','ice','sky'])for(let x=-25;x<=25;x+=3)for(let z=-20;z<=35;z+=3){
  assert.equal(habitatPlacement(id,0,x,z),drySoil(id,0,x,z)&&!(id==='home'&&homePath(x,z,.22)))
 }
})
