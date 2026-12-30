import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {habitatFish,fishHabitats} from '../../../src/world/fishing/catalog/fish-diversity.js'
import {trophy} from '../../../src/render/shops/trophy.ts'
import {livery} from '../../../src/render/fishing/catalog/fish-livery.ts'
test('all 133 appended fish have intentional family/livery variations and representative actual 3D bodies',()=>{
 const codes=new Set()
 for(const f of habitatFish){
  const art=livery(f.name,f.color)
  assert.equal(art.kind,f.kind)
  assert.equal(art.motif,f.motif)
  codes.add([art.kind,art.base.getHexString(),art.fin.getHexString(),art.depth,art.length,art.motif].join('/'))
 }
 assert.equal(codes.size,habitatFish.length)
 const representatives=fishHabitats.map((_,i)=>habitatFish[i*7+i%7])
 const parent=new T.Group(),show=trophy(parent),unique=new Set()
 for(const f of representatives){
  show(f.name,f.color,.3)
  const root=parent.children[0],skin=root.getObjectByName('specimen-skin'),box=new T.Box3().setFromObject(root)
  assert.ok(skin.isMesh&&skin.geometry.attributes.position.array.every(Number.isFinite))
  assert.ok(!box.isEmpty()&&box.getSize(new T.Vector3()).length()>.3)
  unique.add(skin.geometry.attributes.position.array.slice(0,60).join(','))
 }
 assert.equal(unique.size,19)
 show.dispose()
})
test('separate simultaneously active fish share safe art; disposing one never destroys the other',()=>{
 const a=new T.Group(),b=new T.Group(),one=trophy(a),two=trophy(b),f=habitatFish.at(-1)
 one(f.name,f.color,0);two(f.name,f.color,.1)
 const first=a.children[0].getObjectByName('specimen-skin'),second=b.children[0].getObjectByName('specimen-skin')
 assert.equal(first.material,second.material)
 assert.notEqual(first.geometry,second.geometry)
 one.dispose();two(f.name,f.color,1)
 assert.ok(b.children[0].visible);two.dispose()
})
test('three detailed profiles alter silhouette instead of adding needless mesh objects',()=>{
 const specimen=key=>habitatFish.find(f=>f.name.includes(key))
 const medaka=specimen('자몽송사리'),guppy=specimen('보랏빛구피'),cat=specimen('이끼수염메기'),sail=specimen('빙벽돛새치')
 assert.equal(livery(medaka.name,medaka.color).form,'medaka')
 assert.equal(livery(cat.name,cat.color).form,'whiskered')
 assert.equal(livery(sail.name,sail.color).form,'sailfish')
 const parent=new T.Group(),draw=trophy(parent)
 const bounds=f=>{
  draw(f.name,f.color,.1)
  const model=parent.children[0],tail=model.getObjectByName('caudal-fin').children[0]
  let meshes=0;model.traverse(o=>{if(o.isMesh)meshes++})
  tail.geometry.computeBoundingBox()
  const t=tail.geometry.boundingBox.getSize(new T.Vector3())
  const skin=model.getObjectByName('specimen-skin').geometry;skin.computeBoundingBox()
  const b=skin.boundingBox.getSize(new T.Vector3())
  return {tail:t,body:b,meshes}
 }
 const m=bounds(medaka),g=bounds(guppy),c=bounds(cat),s=bounds(sail)
 assert.ok(m.tail.y<g.tail.y*.7,'small fork vs ornate guppy fan')
 assert.ok(s.tail.y>m.tail.y*1.6,'sailfish crescent')
 assert.ok(c.body.z>m.body.z,'broad whiskered fish head')
 assert.ok([m,g,c,s].every(x=>x.meshes===6),'same six articulated meshes')
 draw.dispose()
})