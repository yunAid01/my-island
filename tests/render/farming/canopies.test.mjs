import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {atelierMesh,bareAppleTree} from '../../../src/render/atelier.ts'
import {orchardView} from '../../../src/render/orchard-view.ts'

function validate(geo,max){
 const {position:p,normal:n,color,plantPart}=geo.attributes
 assert.ok(plantPart,'separate the bark, foliage and harvest surfaces')
 assert.equal(p.count,plantPart.count)
 assert.ok(geo.index.count<=max*3)
 for(const array of [p,n,color])assert.ok(array.array.every(Number.isFinite))
 for(let i=0;i<p.count;i++)assert.ok(Math.abs(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))-1)<.016)
 return new Set(Array.from(geo.index.array,i=>plantPart.getX(i)))
}

test('a single shaded crown carries folded leaves on all sides and keeps its bark after harvest',()=>{
 const apple=atelierMesh('apple'),cherry=atelierMesh('cherry')
 for(const {geometry:g} of [apple,cherry]){
  const parts=validate(g,5400)
  assert.ok(parts.has(0)&&parts.has(1)&&parts.has(2))
  const {position:p,plantPart}=g.attributes,quadrants=new Set()
  for(let i=0;i<p.count;i++)if(plantPart.getX(i)===2)quadrants.add([p.getX(i)>0,p.getZ(i)>0].join())
  assert.equal(quadrants.size,4)
 }
 assert.equal(apple.material,cherry.material)
 assert.ok(apple.material!==atelierMesh('posy').material)
 const bare=bareAppleTree()
 assert.equal(bare.attributes.position,apple.geometry.attributes.position)
 const before=validate(apple.geometry,5400),after=validate(bare,5400)
 assert.ok(before.has(3)&&!after.has(3)&&after.has(2))
 assert.equal(bare,bareAppleTree())
})

test('three orchard silhouettes share their wood finish and each tree takes just two rigid draws',()=>{
 const scene=new T.Scene(),draw=orchardView(scene),forms=new Set()
 const trees=[0,1,2,0].map(kind=>({kind,ready:0,grown:0,felled:false}))
 draw({trees},1)
 const harvest=i=>scene.getObjectByName('fruit-'+i)
 for(let i=0;i<3;i++){
  const fruit=harvest(i),slot=fruit.parent,trunk=slot.children[0]
  const meshes=[]
  slot.traverse(o=>{if(o.isMesh)meshes.push(o)})
  assert.equal(meshes.length,2)
  const body=trunk.children[0]
  assert.equal(body.material,atelierMesh('apple').material)
  assert.ok(validate(body.geometry,4500).has(2))
  const crop=fruit.children[0].geometry
  assert.ok(validate(crop,1600).has(3))
  const {position:p}=crop.attributes
  assert.ok(Array.from(crop.index.array).some(j=>p.getZ(j)<-.9),'fruit on the back branches')
  forms.add(body.geometry.attributes.position.array.join(','))
 }
 assert.equal(forms.size,3)
 assert.equal(harvest(0).children[0].geometry,harvest(3).children[0].geometry)
 trees[0].ready=10
 draw({trees},3)
 assert.ok(!harvest(0).visible&&harvest(3).visible)
})
