import * as T from 'three'

// Invisible travel rigs and unselected costumes must not enlarge the fitting mirror.
export function visibleOutfitBounds(root:T.Object3D){
 root.updateWorldMatrix(true,true)
 const bounds=new T.Box3(),part=new T.Box3()
 root.traverseVisible(obj=>{
  if(!(obj instanceof T.Mesh)||!obj.geometry.getAttribute('position')?.count)return
  if(!obj.geometry.boundingBox)obj.geometry.computeBoundingBox()
  if(!obj.geometry.boundingBox||obj.geometry.boundingBox.isEmpty())return
  if(obj instanceof T.InstancedMesh){
   if(!obj.boundingBox)obj.computeBoundingBox()
   if(obj.boundingBox)bounds.union(part.copy(obj.boundingBox).applyMatrix4(obj.matrixWorld))
  }else bounds.union(part.copy(obj.geometry.boundingBox).applyMatrix4(obj.matrixWorld))
 })
 return bounds
}
export function fitOutfit(root:T.Object3D,camera:T.OrthographicCamera,aspect=1){
 const bounds=visibleOutfitBounds(root)
 if(bounds.isEmpty())return false
 const center=bounds.getCenter(new T.Vector3())
 camera.position.copy(center).add(new T.Vector3(0,1,6));camera.lookAt(center);camera.updateMatrixWorld(true)
 const view=new T.Box3(),point=new T.Vector3()
 for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z])
  view.expandByPoint(point.set(x,y,z).applyMatrix4(camera.matrixWorldInverse))
 const size=view.getSize(new T.Vector3()),half=Math.max(.4,size.y/2,size.x/2/aspect)*1.13
 camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half
 camera.updateProjectionMatrix()
 return true
}
