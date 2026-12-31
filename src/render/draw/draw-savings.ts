import * as T from 'three'
import {bySize,distantView,tooSmall,type Step} from './distant-view.ts'
import {detailTiles,stretches} from './detail-tiles.ts'

type Tiles={spheres:T.Sphere[],starts:number[],counts:number[],steps:Step[][]}
const tiled=new WeakMap<T.BufferGeometry,Tiles>()
const a=new T.Vector3(),box=new T.Box3()
// Sort the triangles of one wide static mesh by map square, so that only the
// squares on screen need drawing. `reach` is how far its shader moves a vertex.
// Triangles that leave the core, such as the stretched rim of the sea, stay apart.
export function tileGeometry(geo:T.BufferGeometry,cells:number,reach=0,core=0){
 const pos=geo.attributes.position!
 if(!geo.index)geo.setIndex(Array.from({length:pos.count},(_,i)=>i))
 geo.computeBoundingBox()
 const {min,max}=geo.boundingBox!,half=core||Math.max(max.x-min.x,max.z-min.z)/2,u=core?0:(min.x+max.x)/2,w=core?0:(min.z+max.z)/2
 const index=geo.index!,lists:number[][]=Array.from({length:cells*cells+1},()=>[])
 const slot=(v:number)=>Math.min(cells-1,Math.floor((v+half)/(2*half)*cells)),edge=half*1.001
 const xs=Float64Array.from({length:pos.count},(_,i)=>pos.getX(i)-u),zs=Float64Array.from({length:pos.count},(_,i)=>pos.getZ(i)-w)
 for(let i=0;i<index.count;i+=3){
  const j=index.getX(i),k=index.getX(i+1),l=index.getX(i+2),x=xs[j]!,y=xs[k]!,q=xs[l]!,z=zs[j]!,r=zs[k]!,t=zs[l]!
  const out=Math.max(x,y,q,z,r,t)>edge||Math.min(x,y,q,z,r,t)<-edge
  lists[out?cells*cells:slot((z+r+t)/3)*cells+slot((x+y+q)/3)]!.push(j,k,l)
 }
 const tiles:Tiles={spheres:[],starts:[],counts:[],steps:[]}
 let at=0
 for(const list of lists){
  if(!list.length)continue
  box.makeEmpty();for(const j of list)box.expandByPoint(a.fromBufferAttribute(pos,j))
  const sphere=box.getBoundingSphere(new T.Sphere());sphere.radius+=reach
  tiles.spheres.push(sphere);tiles.starts.push(at);tiles.counts.push(list.length)
  // A wide even net has nothing small to leave out; masonry does.
  const {order,steps}=reach||core?{order:list,steps:[]}:bySize(list,pos);tiles.steps.push(steps)
  for(const j of order)index.setX(at++,j)
 }
 index.needsUpdate=true
 tiled.set(geo,tiles)
}

const lowest=-4,slack=2
// Does the shadow of a caster reach anything on screen? The ball is swept along
// the sunlight down to the lowest ground; both ends beyond one side is a miss.
export function shadowInView(view:T.Frustum,ball:T.Sphere,light:T.Vector3){
 const {center:c,radius}=ball,r=radius+slack,fall=Math.max(0,c.y+r-lowest)/Math.max(.05,light.y)
 for(const {normal:n,constant} of view.planes){
  const d=n.dot(c)+constant
  if(d<-r&&d-fall*n.dot(light)<-r)return false
 }
 return true
}

type Draw=T.WebGLRenderer['renderBufferDirect']
const kindOf=(o:T.Object3D)=>o instanceof T.InstancedMesh?o.instanceColor?2:1:0
// Same picture, less work: skips off-screen tiles, and gives a material shared by
// single and instanced meshes one set of programs for each kind. Three otherwise
// rebuilds the program key every time the kind changes, about 90 times a frame.
export function drawSavings(renderer:T.WebGLRenderer,shadow:T.LightShadow,sun:T.DirectionalLight,paintFor?:(o:T.Object3D,m:T.Material)=>T.Material){
 const plain:Draw=renderer.renderBufferDirect.bind(renderer),twins=new WeakMap<T.Material,(T.Material|undefined)[]>()
 const frustum=new T.Frustum(),matrix=new T.Matrix4(),placed=new T.Matrix4(),ball=new T.Sphere(),light=new T.Vector3(),eye=new T.Vector3(),size=new T.Vector2(),lit=shadow.getFrustum()
 let view:T.Frustum|undefined
 const touches=lit.intersectsSphere.bind(lit)
 // Three asks this for every shadow caster; the instance packer does as well.
 lit.intersectsSphere=s=>touches(s)&&(!view||shadowInView(view,s,light))
 function twin(m:T.Material,kind:number){
  let set=twins.get(m)
  if(!set){set=[];set[kind]=m;twins.set(m,set)}
  // The twin reads every live property from the original.
  return set[kind]??=Object.create(m) as T.Material
 }
 renderer.renderBufferDirect=(camera,scene,geometry,material,object,group)=>{
  const paint=twin(paintFor?.(object,material)??material,kindOf(object)),tiles=tiled.get(geometry),one=object instanceof T.InstancedMesh?object:undefined,near=!tiles&&(!one||one.count===1)?detailTiles(geometry):undefined
  if(distantView.coarse>1&&camera!==shadow.camera&&!tiles&&tooSmall(object,geometry,eye.setFromMatrixPosition(camera.matrixWorld),renderer.getDrawingBufferSize(size).y*camera.projectionMatrix.elements[5]!/2))return
  if(!tiles&&!near){plain(camera,scene,geometry,paint,object,group);return}
  const seen=camera===shadow.camera?lit:frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const range=geometry.drawRange,{start,count}=range
  if(near){
   // Half a dot of the picture, or of the shadow map, at the nearest point of the tile.
   const e=camera.projectionMatrix.elements,dots=(camera===shadow.camera?shadow.mapSize.y:renderer.getDrawingBufferSize(size).y)*e[5]!
   const world=one?(one.getMatrixAt(0,placed),placed.premultiply(one.matrixWorld)):object.matrixWorld,grow=world.getMaxScaleOnAxis()
   eye.setFromMatrixPosition(camera.matrixWorld)
   for(const tile of near){
    ball.copy(tile.ball).applyMatrix4(world)
    if(!seen.intersectsSphere(ball))continue
    const far=e[11]?Math.max(0,eye.distanceTo(ball.center)-ball.radius):1
    for(const [from,n] of stretches(tile,far*(camera===shadow.camera?1:distantView.coarse)/(dots*grow))){range.start=from;range.count=n;plain(camera,scene,geometry,paint,object,group)}
   }
   range.start=start;range.count=count
   return
  }
  // One call a tile: a joined range would be new to the driver at every step.
  tiles!.spheres.forEach((sphere,i)=>{
   if(!seen.intersectsSphere(ball.copy(sphere).applyMatrix4(object.matrixWorld)))return
   range.start=tiles!.starts[i]!;range.count=tiles!.counts[i]!
   if(distantView.coarse>1&&camera!==shadow.camera){
    const far=Math.max(1,eye.setFromMatrixPosition(camera.matrixWorld).distanceTo(ball.center)-ball.radius),least=far*distantView.coarse/(renderer.getDrawingBufferSize(size).y*camera.projectionMatrix.elements[5]!*object.matrixWorld.getMaxScaleOnAxis())
    range.count=tiles!.steps[i]!.find(s=>s.size<least)?.count??range.count
   }
   plain(camera,scene,geometry,paint,object,group)
  })
  range.start=start;range.count=count
 }
 return (next:T.Frustum|undefined)=>{
  // Three uploads an instance buffer once per frame number, and a shadow pass has
  // already spent the next one: plants then blinked out on every other frame.
  renderer.info.render.frame++
  view=next;light.copy(sun.position).sub(sun.target.position).normalize()
 }
}
