import test from 'node:test'
import assert from 'node:assert/strict'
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
