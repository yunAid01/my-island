import * as T from 'three'
import type {IslandId} from '../world/islands.ts'
import {treeRadius,stumpRadius} from '../world/tree-footprint.ts'
import {farmContact,farmDuration} from '../world/farm-motion.ts'
import {chopTree,islandTrees,restoreCuts,woodKinds,treeBlocked,type IslandTree} from '../world/island-trees.ts'
import {rise,span} from '../world/harbor.ts'
import type {Settlement} from '../world/settlement.ts'
import {islandStorage} from './island-storage.ts'
import {islandWood} from './island-wood.ts'
import {sceneryBatch} from './scenery-pass.ts'
import {treeFall} from './settlement-view.ts'
import {logBook} from '../world/forage.ts'

function plant(parent:T.Group,id:IslandId,trees:readonly IslandTree[]){
 const root=new T.Group()
 root.name='island-forest'
 root.scale.set(1/span,1/rise,1/span)
 parent.add(root)
 const poses=trees.map(p=>{
  const g=new T.Group()
  g.position.set(p.x,p.y,p.z)
  g.scale.set(p.width,p.height,p.width)
  g.rotation.y=p.angle
  return g
 })
 const fall=treeFall(root,poses,true)
 // Atlas owns the two timber geometries, but the flying leaf geometry is shared.
 root.traverse(o=>{
  if(o instanceof T.InstancedMesh){
   o.userData.ownGeometry=o.name!=='orchard-leaves'
   o.userData.ownMaterial=true
  }
 })
 const batches=woodKinds[id].map(kind=>{
  const models=poses.filter((_,i)=>trees[i]!.kind===kind)
  const material=new T.MeshStandardMaterial({vertexColors:true,flatShading:false,roughness:.89,side:T.DoubleSide})
  const mesh=new T.InstancedMesh(islandWood(id,kind),material,models.length)
  mesh.castShadow=mesh.receiveShadow=true
  mesh.name='forest-'+kind
  mesh.userData.owned=mesh.userData.awayTree=true
  sceneryBatch(mesh)
  root.add(mesh)
  return {models,mesh}
 })
 const matrix=new T.Matrix4()
 return (cuts:number[],index:number,age:number,now:number)=>{
  fall(cuts,Number.isFinite(age)?'chop':'',index,age,now)
  // Bake only the changing trunk hinges into the batches, before the atlas scale.
  for(const {models,mesh} of batches){
   mesh.count=0
   for(const pose of models){
    if(!pose.visible)continue
    matrix.identity()
    for(let p:T.Object3D|null=pose;p&&p!==root;p=p.parent){
     p.updateMatrix()
     matrix.premultiply(p.matrix)
    }
    mesh.setMatrixAt(mesh.count++,matrix)
   }
   mesh.boundingSphere=null
   mesh.instanceMatrix.needsUpdate=true
  }
 }
}

export function islandForest(parent:T.Group,active:()=>number){
 let zone='',key='',index=-1,nextGrowth=Infinity,animating=false
 let island:IslandId|undefined
 let trees:readonly IslandTree[]=[],cuts:number[]=[],radii:number[]=[]
 let draw:ReturnType<typeof plant>|undefined
 const temporary=new Map<string,string>()
 function clear(){
  island=undefined
  zone=key='';index=-1;trees=[];cuts=[];radii=[];draw=undefined;animating=false
 }
 function load(now:number){
  let raw=temporary.get(key)
  if(!raw)try{raw=islandStorage.getItem(key)??undefined}catch{}
  cuts=restoreCuts(raw??null,trees.length,now)
 }
 function tick(age:number){
  if(!draw)return
  const now=Date.now(),current=zone+'.'+active()
  if(current!==key){
   key=current;index=-1;load(now)
  }else if(!animating&&!Number.isFinite(age)&&now<nextGrowth)return
  animating=Number.isFinite(age)&&index>=0
  draw(cuts,index,age,now)
  // Compute from the same saved cut and animation phase as the rendered batch.
  const phase=(age-farmContact)/(farmDuration-farmContact)
  radii=trees.map((p,i)=>{
   const felled=cuts[i]!>now,active=felled&&animating&&i===index,u=active?phase:felled?1:0
   return Math.max(u<.69?treeRadius(p.kind,p.width):0,u>.18?stumpRadius:0)
  })
  nextGrowth=Infinity
  for(const t of cuts)if(t>now)nextGrowth=Math.min(nextGrowth,t)
 }
 function show(id:IslandId,seed:number){
  clear()
  island=id
  zone='kkuik.forest.v1.'+id+'.'+seed
  trees=islandTrees(id,seed)
  draw=plant(parent,id,trees)
  tick(Infinity)
 }
 function nearest(x:number,z:number,range:number){
  const now=Date.now()
  let target:IslandTree|undefined,best=range*range
  trees.forEach((p,i)=>{
   const d=(p.x-x)**2+(p.z-z)**2
   if(d<best&&cuts[i]!<=now){target=p;best=d}
  })
  return target
 }
 function chop(tree:IslandTree,home:Settlement){
  const i=trees.indexOf(tree),now=Date.now()
  if(!island||i<0||key!==zone+'.'+active())return
  load(now)
  if(!chopTree(home,cuts,i,now,island)){nextGrowth=0;return}
  index=i
  const reward=logBook.find(p=>p.id===island)!.name+' 1개 · 목재 3개 · +30마일'
  const value=JSON.stringify(cuts)
  try{islandStorage.setItem(key,value);temporary.delete(key)}
  catch{temporary.set(key,value);return reward+' · 그루터기는 이번 접속 동안만 남아.'}
  return reward+' · 1시간 뒤에 다시 자라.'
 }
 return {show,clear,tick,nearest,chop,blocked:(x:number,z:number)=>treeBlocked(trees,x,z,radii)}
}
