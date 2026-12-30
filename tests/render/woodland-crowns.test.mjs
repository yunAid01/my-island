import test from 'node:test'
import assert from 'node:assert/strict'
import {woodlandGeometry} from '../../src/render/plants/woodland.ts'

// Leafy crowns self-shade: the underside of a canopy sits in its own shadow,
// the sunlit top is warmer and brighter. Compare faces pointing down and up.
function shading(kind){
 const g=woodlandGeometry(kind).toNonIndexed();g.computeVertexNormals()
 const p=g.getAttribute('position'),n=g.getAttribute('normal'),c=g.getAttribute('color')
 const sum={up:0,down:0,nu:0,nd:0},tones=new Set()
 for(let i=0;i<p.count;i++){
  if(p.getY(i)<3.2)continue
  const l=.2126*c.getX(i)+.7152*c.getY(i)+.0722*c.getZ(i)
  tones.add(Math.round(c.getX(i)*40)+','+Math.round(c.getY(i)*40)+','+Math.round(c.getZ(i)*40))
  if(n.getY(i)>.6){sum.up+=l;sum.nu++}else if(n.getY(i)< -.4){sum.down+=l;sum.nd++}
 }
 return {ratio:(sum.up/sum.nu)/(sum.down/sum.nd),tones:tones.size}
}
test('broadleaf crowns are darker underneath than on top and vary in tone',()=>{
 for(const kind of ['maple','birch','willow']){
  const {ratio,tones}=shading(kind)
  assert.ok(ratio>1.35,kind+' top/underside '+ratio.toFixed(2))
  assert.ok(tones>120,kind+' tones '+tones)
 }
})
test('each tree stays a single draw-sized mesh',()=>{
 for(const kind of ['maple','birch','willow','pine'])assert.ok(woodlandGeometry(kind).getAttribute('position').count<60000,kind)
})

test('every tree family rounds its crown with shared normals instead of flat facets',async()=>{
 const {Scene}=await import('three')
 const {woodland}=await import('../../src/render/plants/woodland.ts')
 const {islandWood}=await import('../../src/render/land/island-wood.ts')
 const scene=new Scene()
 woodland(scene)
 scene.traverse(o=>{if(o.isMesh)assert.equal(o.material.flatShading,false,o.name)})
 for(const kind of ['pine','birch','willow','palm']){
  const g=islandWood('amazon',kind),p=g.getAttribute('position'),n=g.getAttribute('normal'),spots=new Map()
  for(let i=0;i<p.count;i++){
   assert.ok(Math.abs(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))-1)<.01||kind==='palm',kind)
   const key=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*512)).join()
   spots.set(key,[...spots.get(key)??[],i])
  }
  // Coincident vertices on the same side of a leaf light as one surface.
  let split=0,shared=0
  for(const spot of spots.values())for(const i of spot)for(const j of spot){
   if(i>=j)continue
   const dot=n.getX(i)*n.getX(j)+n.getY(i)*n.getY(j)+n.getZ(i)*n.getZ(j)
   if(dot>.34){shared++;if(dot<.9)split++}
  }
  assert.ok(split<=Math.max(8,shared*.12),kind+' visible seams '+split+'/'+shared)
 }
})

