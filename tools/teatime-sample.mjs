// Sample the production rig. These matrices are column-major in world space,
// including the lean, hand reach and turn of the cup at the lips.
import {Matrix4,Scene,Vector3} from 'three'
import {friend} from '../src/render/people/friends.ts'
import {neighborModel} from '../src/render/residents/visual/neighbor-model.ts'
import {hostSip} from '../src/render/residents/dialogue/host-sip.ts'
import {residents} from '../src/world/residents/roster/neighbors.ts'
import {snackDuration} from '../src/world/plaza/snack.ts'

const fps=24
const links=[-1,1].flatMap(side=>['sleeve','forearm','hand'].map(part=>'snack-'+part+'-'+side))
function parts(link){
 const children=[],inverse=link.matrixWorld.clone().invert()
 link.traverse(m=>{
  if(!m.isMesh)return
  const local=new Matrix4().multiplyMatrices(inverse,m.matrixWorld)
  const attr=m.geometry.getAttribute('position')
  const xyz=Array.from({length:attr.count},(_,i)=>new Vector3().fromBufferAttribute(attr,i).applyMatrix4(local).toArray())
  const indices=m.geometry.index?.array??Array.from({length:attr.count},(_,i)=>i)
  children.push({xyz,tri:Array.from(indices),color:m.material.color.getHex()})
 })
 return children
}
function sample(kind,host){
 const scene=new Scene()
 const npc=host?neighborModel(scene,residents[0][0]):undefined
 const sip=npc&&hostSip(npc)
 const player=host?undefined:friend(scene,false)
 const root=npc?.root??player.root
 const head=npc?.head??root.getObjectByName('portrait-head')
 const frames=[]
 let meshes
 for(let i=0;i<fps*snackDuration;i++){
  const age=i/fps
  if(host){npc.animate(age,0,false);sip.pose(age,kind)}
  else{player.animate(age,0,false);player.snack({kind,age})}
  scene.updateMatrixWorld(true)
  const bones=links.map(name=>root.getObjectByName(name))
  meshes??=bones.map(parts)
  const mouth=head.localToWorld(host?new Vector3(0,-.217,.544):new Vector3(0,-.19,.61))
  const food=root.getObjectByName('serving-'+kind)
  const model=food.children[0].geometry.name
  frames.push({bones:bones.map(b=>b.matrixWorld.toArray()),mouth:mouth.toArray(),food:food.matrixWorld.toArray(),model})
 }
 return {host,kind,frames,meshes}
}
const clips=['tea','cookie'].flatMap(kind=>[false,true].map(host=>sample(kind,host)))
process.stdout.write(JSON.stringify({fps,links,clips},(_,v)=>typeof v==='number'?Math.round(v*1e7)/1e7:v))
