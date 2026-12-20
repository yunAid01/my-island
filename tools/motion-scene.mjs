// Bundled only for the local art bench. No game server, account or save is opened.
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {friend} from '../src/render/friends.ts'
import {walker} from '../src/render/walker.ts'
import {neighborModel} from '../src/render/neighbor-model.ts'
import {neighborProps} from '../src/render/neighbor-props.ts'
import {residents} from '../src/world/neighbors.ts'
import {monster,braceMonster} from '../src/render/monster.ts'
import {wildlife} from '../src/render/wildlife.ts'
import {isAnatomy,anatomy} from '../src/render/anatomy.ts'
import {carving} from '../src/render/carvings.ts'
import {daylight,contactShade} from '../src/render/daylight.ts'

function cast(){
 const group=new T.Group()
 const yun=friend(group,false),park=friend(group,true)
 const pet=walker(group,'pajamas')
 const spec=residents[2][0],neighbor=neighborModel(group,spec)
 neighborProps(neighbor,spec.prop)
 const rabbit=new T.Group(),foe=new T.Group()
 group.add(rabbit,foe)
 const hop=wildlife(rabbit,'구름토끼',0xfff6e7,(joint,cut,color,x,y,z,w,h,d,roll=0)=>{
  const mesh=new T.Mesh(isAnatomy(cut)?anatomy(cut):carving(cut),new T.MeshStandardMaterial({color}))
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.z=roll
  joint.add(mesh)
 })
 const walk=monster(foe,'lava',0)
 const roots=[yun.root,park.root,pet.root,neighbor.root,rabbit,foe]
 const labels=['Yun','Park','Boksul','Neighbor','Cloud hare','Magma']
 for(const [i,root] of roots.entries()){
  root.name=labels[i]
  root.position.x=(i-2.5)*2.12
  root.rotation.y=[-.58,.66,-.34,.21,-.41,.26][i]
 }
 pet.root.scale.multiplyScalar(1.18)
 foe.scale.setScalar(1.26)
 return {group,pose(frame){
  const t=frame/24
  yun.animate(t+1,1,false,1.68/24,'net')
  park.animate(t+1,0,false,0)
  park.work(t<1.65?'water':'',t)
  pet.move(2+t,1.04/24,1/24)
  neighbor.animate(1+t,t<.36?1:0,t>=.36,t>.6&&t<1.42)
  hop(t+1.18)
  foe.position.y=walk(1+t,1+.55*t)
  if(frame===15)braceMonster(foe)
  group.updateMatrixWorld(true)
 }}
}

// Give instances editable names and preserve local pivots for the Graph Editor.
// Materials such as blinks switch via a stepped scale track on each variant.
function recorder(){
 const output=new T.Scene(),records=new Map(),times=[]
 function sample(src,time){
  const n=times.length
  times.push(time)
  function visit(o,parent){
   if(!o.visible)return
   const key=o.uuid+(o.isMesh?o.material.uuid:'')
   let record=records.get(key)
   if(!record){
    const target=o.isMesh&&!o.isInstancedMesh?new T.Mesh(o.geometry,o.material):new T.Group()
    target.name=(o.name||o.type)+'_'+records.size
    parent.add(target)
    record={target,keys:[],pieces:[]}
    records.set(key,record)
    if(o.isInstancedMesh)for(let i=0;i<o.count;i++){
     const part=new T.Mesh(o.geometry,o.material)
     part.name=target.name+'_part'+i
     target.add(part)
     const child={target:part,keys:[]}
     records.set(part.uuid,child)
     record.pieces.push(child)
    }
   }
   const frame=v=>[v.position.toArray(),v.quaternion.toArray(),v.scale.toArray(),v.morphTargetInfluences?.slice()]
   record.keys[n]=frame(o)
   for(const [i,part] of record.pieces.entries()){
    const item=part.target
    o.getMatrixAt(i,item.matrix)
    item.matrix.decompose(item.position,item.quaternion,item.scale)
    part.keys[n]=frame(item)
   }
   for(const child of o.children)visit(child,record.target)
  }
  visit(src,output)
 }
 async function finish(){
  const tracks=[]
  for(const {target,keys} of records.values()){
   const first=keys.find(Boolean)
   const fields=['position','quaternion','scale','morphTargetInfluences']
   for(const [k,prop] of fields.entries()){
    if(!first[k])continue
    const values=times.map((_,i)=>keys[i]?.[k]??(k===2?[0,0,0]:first[k]))
    if(k===3)target.morphTargetInfluences=values[0].slice()
    else target[prop].fromArray(values[0])
    const data=values.flat()
    if(!data.every(Number.isFinite))throw Error('Bad transform '+target.name)
    if(data.every((v,i)=>Math.abs(v-values[0][i%values[0].length])<1e-6))continue
    const Track=k===1?T.QuaternionKeyframeTrack:k===3?T.NumberKeyframeTrack:T.VectorKeyframeTrack
    const discrete=k===2&&times.some((_,i)=>!keys[i])
    tracks.push(new Track(target.uuid+'.'+prop,times,data,discrete?T.InterpolateDiscrete:T.InterpolateLinear))
   }
  }
  const clip=new T.AnimationClip('Island performance',-1,tracks)
  const bin=await new GLTFExporter().parseAsync(output,{binary:true,animations:[clip]})
  return new Promise((resolve,reject)=>{
   const r=new FileReader()
   r.onload=()=>resolve(r.result.split(',')[1])
   r.onerror=()=>reject(r.error)
   r.readAsDataURL(new Blob([bin]))
  })
 }
 return {sample,finish}
}

export async function study(){
 const scene=new T.Scene(),set=cast(),take=recorder()
 scene.add(set.group)
 const sun=daylight(scene,1024)
 sun.update('home',new T.Vector3(),false,1)
 const rig=new T.Group()
 scene.add(rig)
 for(const model of set.group.children){
  const stand=new T.Group()
  stand.position.x=model.position.x
  rig.add(stand)
  contactShade(stand,1.88)()
 }
 const camera=new T.OrthographicCamera(-6.5,6.5,1.56,-1.56,.1,100)
 camera.position.set(0,3.6,14);camera.lookAt(0,1.13,0)
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 renderer.setSize(1560,374)
 const sheet=document.createElement('canvas')
 sheet.width=1560;sheet.height=374*3
 const pen=sheet.getContext('2d')
 const shots=[8,23,36]
 for(let frame=0;frame<=48;frame++){
  set.pose(frame)
  take.sample(set.group,frame/24)
  const row=shots.indexOf(frame)
  if(row<0)continue
  scene.background=new T.Color([0xfff3dc,0xe4f4ee,0xeaf0ff][row])
  renderer.render(scene,camera)
  pen.drawImage(renderer.domElement,0,row*374)
  pen.fillStyle='#344d59'
  pen.font='bold 19px monospace'
  pen.fillText('F'+String(frame).padStart(2,'0'),20,row*374+32)
 }
 renderer.dispose()
 return {glb:await take.finish(),sheet:sheet.toDataURL('image/jpeg',.92).split(',')[1]}
}
