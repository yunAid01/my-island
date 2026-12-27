import {islandNow} from '../island-time.ts'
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
import {coconut,pickCoconuts} from '../world/fruit-picking.ts'
import type {SharedResources} from './resource-sync.ts'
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
 root.traverse(o=>{
  if(o instanceof T.InstancedMesh){
   o.userData.ownGeometry=o.name!=='orchard-leaves'
   o.userData.ownMaterial=true
  }
 })
 const batches=woodKinds[id].map(kind=>{
  const models=poses.filter((_,i)=>trees[i]!.kind===kind)
  const material=new T.MeshStandardMaterial({vertexColors:true,flatShading:false,roughness:.89,side:T.DoubleSide,shadowSide:T.BackSide})
  return (kind==='palm'?[false,true]:[false]).map(bare=>{
  const mesh=new T.InstancedMesh(islandWood(id,kind,bare),material,models.length)
  mesh.castShadow=mesh.receiveShadow=true
  mesh.name='forest-'+kind+(bare?'-picked':'')
  mesh.userData.owned=mesh.userData.awayTree=true
  sceneryBatch(mesh)
  root.add(mesh)
  return {models,mesh,bare}
  })
 }).flat()
 const matrix=new T.Matrix4()
 return (cuts:number[],index:number,age:number,now:number,picked:(i:number)=>boolean)=>{
  fall(cuts,Number.isFinite(age)?'chop':'',index,age,now)
  for(const {models,mesh,bare} of batches){
   mesh.count=0
   for(const pose of models){
    if(!pose.visible||picked(poses.indexOf(pose))!==bare)continue
    matrix.identity()
    for(let p:T.Object3D|null=pose;p&&p!==root;p=p.parent){
     p.updateMatrix()
     matrix.premultiply(p.matrix)
    }
    mesh.setMatrixAt(mesh.count++,matrix)
   }
   mesh.visible=mesh.count>0
   mesh.boundingSphere=null
   mesh.instanceMatrix.needsUpdate=true
  }
 }
}

export function islandForest(parent:T.Group,active:()=>number){
 let zone='',key='',index=-1,nextGrowth=Infinity,animating=false,rests:number[]=[],hold=0
 let island:IslandId|undefined,seed=0,shared:SharedResources|null|undefined,sharedRevision=-2
 let trees:readonly IslandTree[]=[],cuts:number[]=[],radii:number[]=[]
 let draw:ReturnType<typeof plant>|undefined
 const temporary=new Map<string,string>()
 function clear(){
  island=undefined
  rests=[];hold=0
  zone=key='';index=-1;trees=[];cuts=[];radii=[];draw=undefined;animating=false
 }
 const fruitKey=()=>key+'.fruit'
 function load(now:number){
  let raw=temporary.get(key)
  if(!raw)try{raw=islandStorage.getItem(key)??undefined}catch{}
  cuts=restoreCuts(raw??null,trees.length,now)
  let fruit=temporary.get(fruitKey())
  if(!fruit)try{fruit=islandStorage.getItem(fruitKey())??undefined}catch{}
  rests=restoreCuts(fruit??null,trees.length,now)
 }
 function tick(age:number){
  if(!draw)return
  const now=islandNow(),current=zone+'.'+active()
  if(current!==key){
   key=current;index=-1;load(now);nextGrowth=0
  }else if(shared&&shared.revision()!==sharedRevision)nextGrowth=0
  if(shared&&island){cuts=shared.cuts(island,seed,trees.length);sharedRevision=shared.revision()}
  if(!animating&&!Number.isFinite(age)&&now<nextGrowth)return
  animating=Number.isFinite(age)&&index>=0
  draw(cuts,index,age,now,i=>rests[i]!>now&&now>=hold)
  // Compute from the same saved cut and animation phase as the rendered batch.
  const phase=(age-farmContact)/(farmDuration-farmContact)
  radii=trees.map((p,i)=>{
   const felled=cuts[i]!>now,active=felled&&animating&&i===index,u=active?phase:felled?1:0
   return Math.max(u<.69?treeRadius(p.kind,p.width):0,u>.18?stumpRadius:0)
  })
  nextGrowth=Infinity
  for(const t of [...cuts,...rests,hold])if(t>now)nextGrowth=Math.min(nextGrowth,t)
 }
 function show(id:IslandId,variant:number){
  clear()
  island=id;seed=variant
  zone='kkuik.forest.v1.'+id+'.'+seed
  trees=islandTrees(id,seed)
  draw=plant(parent,id,trees)
  tick(Infinity)
 }
 function nearest(x:number,z:number,range:number){
  const now=islandNow()
  let target:IslandTree|undefined,best=range*range
  trees.forEach((p,i)=>{
   const d=(p.x-x)**2+(p.z-z)**2
   if(d<best&&cuts[i]!<=now){target=p;best=d}
  })
  return target
 }
 function fruit(tree:IslandTree){
  const i=trees.indexOf(tree)
  return tree.kind!=='palm'||i<0?undefined:Math.max(0,rests[i]!-islandNow())
 }
 function pick(tree:IslandTree,home:Settlement){
  const i=trees.indexOf(tree),now=islandNow()
  if(!island||tree.kind!=='palm'||i<0||key!==zone+'.'+active())return
  load(now);if(shared&&island)cuts=shared.cuts(island,seed,trees.length)
  if(cuts[i]!>now||!pickCoconuts(home,rests,i,now)){nextGrowth=0;return}
  hold=now+farmContact*1000;nextGrowth=0
  const value=JSON.stringify(rests)
  try{islandStorage.setItem(fruitKey(),value);temporary.delete(fruitKey())}
  catch{temporary.set(fruitKey(),value)}
  return '코코넛 '+coconut.count+'개를 따서 팔았어 · +'+coconut.miles+'마일'
 }
 function chop(tree:IslandTree,home:Settlement){
  const i=trees.indexOf(tree),now=islandNow()
  if(shared||!island||i<0||key!==zone+'.'+active())return
  load(now)
  if(!chopTree(home,cuts,i,now,island)){nextGrowth=0;return}
  index=i
  const reward=logBook.find(p=>p.id===island)!.name+' 1개 · 목재 3개 · +30마일'
  const value=JSON.stringify(cuts)
  try{islandStorage.setItem(key,value);temporary.delete(key)}
  catch{temporary.set(key,value);return reward+' · 그루터기는 이번 접속 동안만 남아.'}
  return reward+' · 1시간 뒤에 다시 자라.'
 }
 return {show,clear,tick,nearest,chop,fruit,pick,slot:(tree:IslandTree)=>trees.indexOf(tree),shared:(sync?:SharedResources|null)=>{shared=sync;nextGrowth=0},blocked:(x:number,z:number)=>treeBlocked(trees,x,z,radii)}
}
