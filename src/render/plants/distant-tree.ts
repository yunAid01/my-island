import * as T from 'three'

// Cluster the existing silhouette instead of storing a second asset. Reuse
// the positions, normals and leaf colour masks; only the index is new.
function silhouette(full:T.BufferGeometry){
 const p=full.getAttribute('position'),grid=new Map<number,number>()
 const vertices=new Uint32Array(p.count)
 for(let i=0;i<p.count;i++){
  // The narrow trunk needs smaller cells than the crown.
  const y=p.getY(i),scale=y<2.4?3:1.1
  const key=Math.round(p.getX(i)*scale)+256*Math.round(p.getZ(i)*scale)+65536*Math.round(y*scale)+(y<2.4?1<<26:0)
  const v=grid.get(key)
  if(v===undefined)grid.set(key,i)
  vertices[i]=v??i
 }
 const indices=full.index!.array,out:number[]=[],seen=new Set<number>()
 for(let i=0;i<indices.length;i+=3){
  const a=vertices[indices[i]!]!,b=vertices[indices[i+1]!]!,c=vertices[indices[i+2]!]!
  if(a===b||b===c||a===c)continue
  const low=Math.min(a,b,c),high=Math.max(a,b,c)
  const key=(low*p.count+high)*p.count+(a+b+c-low-high)
  if(!seen.has(key)){seen.add(key);out.push(a,b,c)}
 }
 const lod=new T.BufferGeometry()
 for(const [name,attr] of Object.entries(full.attributes))lod.setAttribute(name,attr)
 lod.setIndex(out)
 return lod
}

export function distantTree(mesh:T.InstancedMesh){
 const distant=new T.InstancedMesh(silhouette(mesh.geometry),mesh.material,mesh.count)
 distant.castShadow=mesh.castShadow;distant.receiveShadow=mesh.receiveShadow
 distant.name='distant-tree';distant.visible=false
 // The full-sized instance bounds have already passed the view/shadow test.
 distant.frustumCulled=false
 mesh.add(distant)
 mesh.addEventListener('dispose',()=>{distant.dispose();distant.geometry.dispose()})
 return distant
}

// At the switching distance a tree is about a tenth of the viewport height.
// Map zoom is orthographic, so its coverage depends only on the lens.
export function distantScale(camera:T.Camera){
 const height=64*camera.projectionMatrix.elements[5]!*.5
 return camera instanceof T.OrthographicCamera?(height<1?0:Infinity):height*height
}
