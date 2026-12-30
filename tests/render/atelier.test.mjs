import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {yardProp} from '../../src/render/homes/yard-props.ts'
import {atelierMesh} from '../../src/render/atelier/atelier.ts'

test('Blender pieces share geometry, retain split normals and use one draw per rigid part',()=>{
 for(const id of ['bench','table','mill','light','bloom','post','rotor','pendant','posy','cherry','gable']){
  const a=atelierMesh(id),b=atelierMesh(id)
  assert.notEqual(a,b)
  assert.equal(a.geometry,b.geometry)
  assert.equal(a.material,b.material)
  const g=a.geometry
  assert.equal(g.name,'atelier-'+id)
  assert.ok(g.index.count>120&&g.index.count<33000,id)
  for(const k of ['position','normal','color']){
   assert.equal(g.attributes[k].count,g.attributes.position.count)
   assert.ok(g.attributes[k].array.every(Number.isFinite))
  }
  assert.ok(g.index.array.every(i=>i<g.attributes.position.count))
  const n=new Vector3()
  for(let i=0;i<g.attributes.normal.count;i++)assert.ok(Math.abs(n.fromBufferAttribute(g.attributes.normal,i).length()-1)<.016,id)
  if(['rotor','pendant','cherry','posy','gable'].includes(id))continue
  const model=yardProp(id)
  const pieces=[]
  model.traverse(o=>{if(o.isMesh)pieces.push(o)})
  assert.equal(pieces.length,['mill','light'].includes(id)?2:1)
  assert.equal(pieces[0].geometry,g)
 }
 const tree=new Box3().setFromObject(atelierMesh('cherry'))
 assert.ok(tree.max.y>3.8&&tree.max.y<5.5&&Math.abs(tree.min.y)<.025)
})
