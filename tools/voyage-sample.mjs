import {Group,Vector3} from 'three'
import {ids} from '../src/world/land/terrain.ts'
import {voyageVistas} from '../src/render/voyage-vistas/scene.ts'
import {routeEffects} from '../src/render/atlas/route-effects.ts'

// Export the actual position/color/index buffers, including hinge transforms.
// Pipe to a temporary JSON file for tools/voyage-review.py.
const routes={}
function sample(root){
 const vertices=[],triangles=[],paint=[],p=new Vector3()
 root.updateWorldMatrix(true,true)
 root.traverse(o=>{
  if(!o.isMesh)return
  const {position,color}=o.geometry.attributes
  const start=vertices.length
  for(let i=0;i<position.count;i++){
   p.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld)
   vertices.push([p.x,-p.z,p.y].map(x=>Math.round(x*10000)/10000))
   paint.push([color.getX(i),color.getY(i),color.getZ(i)].map(x=>Math.round(x*10000)/10000))
  }
  const idx=o.geometry.index
  for(let i=0;i<(idx?.count??position.count);i+=3)triangles.push([0,1,2].map(j=>start+(idx?idx.getX(i+j):i+j)))
 })
 return {name:root.name,vertices,triangles,paint}
}
for(const id of ids.slice(1)){
 const {root,update}=voyageVistas(new Group(),id)
 update(7)
 const details=new Group()
 routeEffects(details,id,false)
 const charm=details.getObjectByName('route-detail-'+id)
 routes[id]=[...root.children.map(sample),sample(charm)]
}
process.stdout.write(JSON.stringify(routes))
