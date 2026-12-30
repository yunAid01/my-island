import {distantView} from '../draw/distant-view.ts'
import * as T from 'three'
import {isCover} from '../people/walker-window.ts'
import {copied,lookOfPaint,partable,shapeVersion,smallShape} from './family.ts'
import {partPool,type PartPool} from './pool.ts'
import {placeShown} from './place-shown.ts'

// People, pets and small props are built from dozens of separately moving parts,
// and each part was its own draw, twice with its shadow. Here every part keeps its
// place and colour, but all parts of one kind of surface are drawn together.
// Nothing in the scene changes: a part only sits out the ordinary pass it was drawn in.
type Group={parts:T.Mesh[],copies:number,born:number,seen:number,pool?:PartPool}
const few=4,forget=900,settle=20
type Part={geometry:T.BufferGeometry,version:number,places:unknown,ok:boolean,ball:T.Sphere}
export function crowdBatch(renderer:T.WebGLRenderer,scene:T.Scene){
 const parts=new WeakMap<T.Mesh,Part>(),looks=lookOfPaint(),groups=new Map<string,Group>()
 const resting:T.Mesh[]=[],layers:number[]=[],size=new T.Vector2(),moving=new WeakSet<T.BufferGeometry>()
 const frustum=new T.Frustum(),matrix=new T.Matrix4(),at=new T.Matrix4(),ball=new T.Sphere(),eye=new T.Vector3()
 let now=0,mask=1,near=0,lens:T.Camera,shadow:T.Frustum|undefined
 function partOf(o:T.Mesh){
  const g=o.geometry,known=parts.get(o),version=shapeVersion(g)
  if(known&&known.geometry===g&&known.version===version&&known.places===g.attributes.position)return known
  // A shape that is rewritten while it is shown is not worth copying.
  if(known&&known.geometry===g)moving.add(g)
  const ok=smallShape(g)&&!moving.has(g)
  if(ok&&!g.boundingSphere)g.computeBoundingSphere()
  const part={geometry:g,version,places:g.attributes.position,ok,ball:g.boundingSphere??ball};parts.set(o,part)
  return part
 }
 // Seen, or throwing a shadow that is seen, and at least a dot on the screen.
 function counts(world:T.Matrix4,part:Part){
  ball.copy(part.ball).applyMatrix4(world)
  const far=(lens as T.PerspectiveCamera).isPerspectiveCamera?eye.distanceTo(ball.center):1
  if(ball.radius*near<.5*far*distantView.coarse**2)return false
  return frustum.intersectsSphere(ball)||!!shadow?.intersectsSphere(ball)
 }
 function take(o:T.Mesh){
  const part=partOf(o)
  if(!part.ok||!partable(o)||isCover(o))return
  const m=o.material as T.MeshStandardMaterial,key=looks(m,now)
  if(!key)return
  const name=key+(o.castShadow?'/cast':'/')+(o.receiveShadow?'/receive':'/')
  let group=groups.get(name)
  if(!group){group={parts:[],copies:0,born:now,seen:now};groups.set(name,group)}
  group.seen=now;group.parts.push(o);group.copies+=copied(o)?.count??1
 }
 function pack({parts:list,copies,born,pool}:Group){
  if(!pool){
   // One or two of a kind are quicker drawn as they are.
   // A glow that changes all the time is a new surface in every frame: no pool for each.
   if(copies<few||now-born<settle)return
   const o=list[0]!
   pool=partPool(scene,o.material as T.MeshStandardMaterial,o.castShadow,o.receiveShadow,mesh=>renderer.compileAsync(mesh,lens,scene))
  }
  pool.begin(now)
  for(const o of list){
   const m=o.material as T.MeshStandardMaterial,part=parts.get(o)!,many=copied(o)
   let all=true
   for(let i=0,n=many?many.count:1;i<n;i++){
    const world=many?(many.getMatrixAt(i,at),at.premultiply(o.matrixWorld)):o.matrixWorld
    if(counts(world,part)&&!pool.put(part.geometry,part.version,world,m,now))all=false
   }
   if(all){resting.push(o);layers.push(o.layers.mask);o.layers.mask=0}
  }
  pool.end()
  return pool
 }
 function visit(o:T.Object3D){
  if(!o.visible)return
  if((o as T.Mesh).isMesh&&o.layers.mask&mask)take(o as T.Mesh)
  for(const child of o.children)visit(child)
 }
 return (camera:T.Camera,light:T.Frustum|undefined,render:()=>void)=>{
  now++;lens=camera;shadow=light;mask=camera.layers.mask
  placeShown(scene);camera.updateWorldMatrix(true,false)
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  eye.setFromMatrixPosition(camera.matrixWorld)
  near=renderer.getDrawingBufferSize(size).y/2*camera.projectionMatrix.elements[5]!
  const own=scene.matrixWorldAutoUpdate
  for(const [name,g] of groups){
   g.parts.length=g.copies=0;g.pool?.hide()
   // Left behind on another island: give its memory back.
   if(now-g.seen>forget){g.pool?.dispose();groups.delete(name)}
  }
  try{
   visit(scene)
   for(const g of groups.values())if(g.copies)g.pool=pack(g)
   scene.matrixWorldAutoUpdate=false
   render()
  }finally{
   scene.matrixWorldAutoUpdate=own
   for(let i=0;i<resting.length;i++)resting[i]!.layers.mask=layers[i]!
   resting.length=layers.length=0
   // Whoever looks through or draws the scene otherwise must not meet the parts twice.
   for(const g of groups.values())g.pool?.hide()
  }
 }
}
