import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Matrix4,Vector3} from 'three'
import {yardProp,turnYardProp} from '../../src/render/homes/yard-props.ts'
import {propPhoto} from '../../src/render/icons/prop-photo.ts'

test('every yard piece rests on the ground and fits its own tile, including the turning blades',()=>{
 for(const [kind,height] of Object.entries({bench:1.15,bloom:.95,post:1.45,mill:2.1,table:1,light:2.1,fir:2.83,snowman:2.12,gifts:1.01,cane:1.83,wreath:1.81,brazier:.61})){
  const root=yardProp(kind)
  let draws=0
  root.traverse(m=>{
   if(!m.isMesh)return
   draws++
   assert.ok(m.isInstancedMesh)
   for(let i=0;i<m.count;i++){
    const matrix=new Matrix4()
    m.getMatrixAt(i,matrix)
    assert.ok(matrix.determinant()>0&&matrix.elements.every(Number.isFinite),kind)
   }
  })
  assert.ok(draws>0&&draws<=8,kind+' '+draws)
  for(let i=0;i<16;i++){
   turnYardProp(root,i*.12)
   // Measure actual blade vertices. Rotating the entire rotor AABB
   // would include empty corners outside its sweep.
   const bounds=new Box3(),matrix=new Matrix4()
   root.updateMatrixWorld(true)
   root.traverse(m=>{
    if(!m.isInstancedMesh)return
    const pos=m.geometry.attributes.position,point=new Vector3()
    for(let j=0;j<m.count;j++){
     m.getMatrixAt(j,matrix)
     matrix.premultiply(m.matrixWorld)
     for(let k=0;k<pos.count;k++)bounds.expandByPoint(point.fromBufferAttribute(pos,k).applyMatrix4(matrix))
    }
   })
   const {min,max}=bounds
   assert.ok(Math.abs(min.y)<.01&&Math.abs(max.y-height)<.2,kind+' '+min.y+' to '+max.y)
   assert.ok(Math.max(-min.x,max.x,-min.z,max.z)<=.87,kind+' '+min.x+' to '+max.x)
  }
 }
})

test('mills share their assets but a preview never rotates the placed mill',()=>{
 const a=yardProp('mill'),b=yardProp('mill')
 const rotor=a.getObjectByName('yard-rotor'),other=b.getObjectByName('yard-rotor')
 assert.equal(rotor.children[0].geometry,other.children[0].geometry)
 assert.equal(rotor.children[0].material,other.children[0].material)
 const yaw=rotor.rotation.z
 turnYardProp(a,1)
 assert.notEqual(rotor.rotation.z,yaw)
 assert.equal(other.rotation.z,yaw)
})

test('the yard inventory has one standalone, text-free icon per model',()=>{
 const icons=['bench','bloom','post','mill','table','light'].map(propPhoto)
 assert.equal(new Set(icons).size,6)
 for(const icon of icons){
  assert.match(icon,/^<svg .*viewBox="0 0 48 48".*<\/svg>$/s)
  assert.doesNotMatch(icon,/<text|href=|undefined/)
 }
})
