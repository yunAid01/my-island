import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {woodlandGeometry} from '../../src/render/woodland.ts'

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

test('refined maple reuses the original root footprint with a lower geometry budget',()=>{
 const geo=woodlandGeometry('maple'),p=geo.getAttribute('position'),leaf=geo.getAttribute('mapleFoliage')
 assert.ok(geo.index.count/3<4936,'the original triangle count')
 assert.equal(leaf.count,p.count)
 const root=[]
 let canopy=0
 for(let i=0;i<p.count;i++){
  const x=Math.round(p.getX(i)*1024),y=Math.round(p.getY(i)*1024),z=Math.round(p.getZ(i)*1024)
  if(y<=768){root.push([x,y,z]);assert.equal(leaf.getX(i),0)}
  canopy+=leaf.getX(i)
 }
 root.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2])
 assert.equal(root.length,84)
 assert.equal(createHash('sha256').update(JSON.stringify(root)).digest('hex'),'2c4c3ae9d65417b96dd33fb822db4beb4c5db2a6388e11f17e6cb8f6e04ea64e')
 assert.ok(canopy>p.count*.7)
})

test('apple and cherry canopies shade from a dark underside to a warm top',async()=>{
 const {atelierGeometry}=await import('../../src/render/atelier.ts')
 for(const kind of ['apple','cherry']){
  const g=atelierGeometry(kind).toNonIndexed();g.computeVertexNormals()
  const p=g.getAttribute('position'),n=g.getAttribute('normal'),c=g.getAttribute('color')
  let up=0,nu=0,down=0,nd=0
  for(let i=0;i<p.count;i++){
   const green=c.getY(i)>c.getX(i)*1.15&&c.getY(i)>c.getZ(i)*1.3
   if(!green||p.getY(i)<1.2)continue
   const l=.2126*c.getX(i)+.7152*c.getY(i)+.0722*c.getZ(i)
   if(n.getY(i)>.6){up+=l;nu++}else if(n.getY(i)< -.4){down+=l;nd++}
  }
  if(kind==='cherry'&&!nu)continue
  assert.ok(nu&&nd,kind)
  assert.ok((up/nu)/(down/nd)>1.3,kind+' '+((up/nu)/(down/nd)).toFixed(2))
 }
})

test('every tree family rounds its crown with shared normals instead of flat facets',async()=>{
 const {Scene}=await import('three')
 const {woodland}=await import('../../src/render/woodland.ts')
 const {islandWood}=await import('../../src/render/island-wood.ts')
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
  assert.ok(split<=shared*.12,kind+' visible seams '+split+'/'+shared)
 }
})


test('crowns turn like rounded volumes without adding a triangle or touching the bark',async()=>{
 const {BufferAttribute}=await import('three')
 const {relaxNormals,softNormals}=await import('../../src/render/woodland.ts')
 const turn=g=>{
  // Mean bend between the two ends of every crown edge that lies on one surface.
  const n=g.getAttribute('normal'),p=g.getAttribute('position'),index=g.index.array
  let sum=0,count=0
  for(let t=0;t<index.length;t+=3)for(let e=0;e<3;e++){
   const i=index[t+e],j=index[t+(e+1)%3]
   if(p.getY(i)<2||p.getY(j)<2)continue
   const dot=n.getX(i)*n.getX(j)+n.getY(i)*n.getY(j)+n.getZ(i)*n.getZ(j)
   if(dot>.2){sum+=1-dot;count++}
  }
  return sum/count
 }
 for(const kind of ['pine','birch']){
  const smooth=woodlandGeometry(kind),raw=softNormals(smooth.clone())
  assert.equal(raw.index.count,smooth.index.count)
  assert.ok(turn(smooth)<turn(raw)*.85,kind+' '+(turn(smooth)/turn(raw)).toFixed(2))
  const bark=raw.clone()
  bark.setAttribute('normal',new BufferAttribute(Float32Array.from(raw.getAttribute('normal').array),3))
  relaxNormals(bark,3,1.9)
  for(let i=0;i<bark.getAttribute('position').count;i++)if(bark.getAttribute('position').getY(i)<1.8)
   assert.ok(Math.abs(bark.getAttribute('normal').getX(i)-raw.getAttribute('normal').getX(i))<1e-3)
 }
})
