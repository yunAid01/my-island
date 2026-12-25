// Rounded light over a clump of leaves.
import * as T from 'three'

// Blender splits vertices where the paint changes. Share the light across those
// splits so a crown turns softly, but keep real folds: leaf backs, bark ridges
// and the tips of a branch meet at more than about seventy degrees.
export function softNormals(geometry:T.BufferGeometry,crease=.34){
 geometry.computeVertexNormals()
 return shareNormals(geometry,crease)
}
function shareNormals(geometry:T.BufferGeometry,crease=.34){
 const position=geometry.getAttribute('position'),normal=geometry.getAttribute('normal')
 const sum=new T.Vector3(),mine=new T.Vector3(),other=new T.Vector3()
 const own=new Float32Array(normal.count*3),spots=new Map<string,number[]>()
 for(let i=0;i<position.count;i++){
  mine.fromBufferAttribute(normal,i).toArray(own,i*3)
  const key=[position.getX(i),position.getY(i),position.getZ(i)].map(v=>Math.round(v*512)).join()
  const spot=spots.get(key)
  if(spot)spot.push(i)
  else spots.set(key,[i])
 }
 for(const spot of spots.values())if(spot.length>1)for(const i of spot){
  mine.fromArray(own,i*3);sum.set(0,0,0)
  for(const j of spot)if(other.fromArray(own,j*3).dot(mine)>crease)sum.add(other)
  if(sum.lengthSq()>1e-6){sum.normalize();normal.setXYZ(i,sum.x,sum.y,sum.z)}
 }
 return geometry
}
// A sculpted crown has few faces. Let each normal lean on its neighbours, so a
// snow cap or leaf mass turns like one rounded volume. Folds stay crisp, bark
// below the crown is untouched, and no triangle is added.
export function relaxNormals(geometry:T.BufferGeometry,passes=3,from=-Infinity,crease=.2){
 const position=geometry.getAttribute('position'),normal=geometry.getAttribute('normal'),index=geometry.index!.array
 const a=new T.Vector3(),b=new T.Vector3()
 for(let pass=0;pass<passes;pass++){
  const own=new Float32Array(normal.count*3)
  for(let i=0;i<normal.count;i++)a.fromBufferAttribute(normal,i).toArray(own,i*3)
  const sum=own.slice()
  for(let t=0;t<index.length;t+=3)for(let e=0;e<3;e++){
   const i=index[t+e]!,j=index[t+(e+1)%3]!
   if(a.fromArray(own,i*3).dot(b.fromArray(own,j*3))<crease)continue
   for(let k=0;k<3;k++){sum[i*3+k]!+=own[j*3+k]!*.5;sum[j*3+k]!+=own[i*3+k]!*.5}
  }
  for(let i=0;i<normal.count;i++)if(position.getY(i)>=from){
   a.fromArray(sum,i*3).normalize()
   normal.setXYZ(i,a.x,a.y,a.z)
  }
 }
 return shareNormals(geometry)
}
