import * as T from 'three'
import {homeTrees,type HomeTree} from '../../world/timber/home-trees.ts'
import {homeHeight} from '../../world/homes/home.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import {distantTree} from '../plants/distant-tree.ts'
import {terrainMesh} from '../land/garden-terrain-sample.ts'
import {sceneryBatch} from '../draw/scenery-pass.ts'
import {timber} from '../homes/settlement-view.ts'
import {fruitTree} from '../trees/fruits.ts'
import {palmTree} from '../trees/palm.ts'
import {woodGeometry} from '../trees/woods.ts'
import {cover} from '../people/walker-window.ts'
import {falls} from './falls.ts'
import {treeMaterials,type Breeze} from './wind.ts'

export type Grove={cut:(id:number)=>number,picked:(id:number)=>number}
const untouched:Grove={cut:()=>0,picked:()=>0}
// A slim birch leaves a slimmer stump than an old maple.
const girth={pine:.95,maple:1,willow:1,birch:.72,palm:.9,fruit:1} as const
export const stumpSize=(t:HomeTree)=>Math.min(1.05,girth[t.kind]*t.size)
type Batch={mesh:T.InstancedMesh,ids:number[],bare:boolean|undefined}
const stands=new WeakMap<T.Object3D,ReturnType<typeof homeStand>>()
export const standOf=(home:T.Object3D)=>stands.get(home)!
// Every tree of 꾸익섬 in one place. One batch for each kind of tree, in fruit or
// picked, holding only those that stand; stumps share another.
export function homeStand(home:T.Object3D,wind?:Breeze){
 const root=new T.Group(),metres=new T.Group(),trees=homeTrees()
 root.name='woodland';metres.scale.set(1/span,1/rise,1/span)
 home.add(root);root.add(metres);metres.updateMatrix()
 let sample:ReturnType<typeof terrainMesh>|undefined
 function ground({x,z,kind,size,lift}:HomeTree){
  if(lift!==undefined)return lift
  if(kind!=='fruit')return homeHeight(x/span,z/span)*rise
  // On the drawn lawn, at the lowest edge of the roots.
  sample??=terrainMesh(false)
  const r=.42*size
  return Math.min(sample(x,z),...[-r,r].flatMap(a=>[-r,r].map(b=>sample!(x+a,z+b))))-.02
 }
 const spots=trees.map(t=>({...t,y:ground(t)})),paint=treeMaterials(wind),batches:Batch[]=[]
 function batch(name:string,geometry:T.BufferGeometry,material:T.Material,ids:number[],bare?:boolean){
  const mesh=new T.InstancedMesh(geometry,material,ids.length)
  mesh.name=name;mesh.castShadow=mesh.receiveShadow=true
  cover(mesh);sceneryBatch(mesh,distantTree(mesh))
  root.add(mesh);batches.push({mesh,ids,bare})
 }
 const of=(kind:HomeTree['kind'],fruit=-1)=>trees.filter(t=>t.kind===kind&&t.fruit===fruit).map(t=>t.id)
 for(const kind of ['maple','birch','willow','pine'] as const)batch(kind,woodGeometry(kind),paint.wood,of(kind))
 for(const nuts of [true,false])batch(nuts?'palm':'palm-picked',palmTree(nuts),paint.palm,of('palm'),!nuts)
 for(const fruit of new Set(trees.filter(t=>t.fruit>=0).map(t=>t.fruit))){
  const {full,bare}=fruitTree(fruit)
  batch(full.name,full,paint.fruit,of('fruit',fruit),false);batch(bare.name,bare,paint.fruit,of('fruit',fruit),true)
 }
 const stumps=new T.InstancedMesh(timber(true),new T.MeshStandardMaterial({vertexColors:true,roughness:.86}),trees.length)
 stumps.name='woodland-stumps';stumps.castShadow=stumps.receiveShadow=true;stumps.count=0;stumps.visible=false
 metres.add(stumps);sceneryBatch(stumps)
 const down=falls(metres),pose=new T.Object3D(),matrix=new T.Matrix4()
 // 0 in fruit, 1 picked, 2 felled, 3 on its way down.
 const state=new Uint8Array(trees.length).fill(9)
 function publish(mesh:T.InstancedMesh,count:number){
  mesh.count=count;mesh.visible=count>0
  mesh.boundingSphere=null;mesh.instanceMatrix.needsUpdate=true
 }
 function place(){
  for(const {mesh,ids,bare} of batches){
   let n=0
   for(const id of ids){
    const now=state[id]!
    if(now===2||bare!==undefined&&(now===1)!==bare)continue
    if(now===3){
     const falling=down.pose(id)
     if(!falling)continue
     matrix.multiplyMatrices(metres.matrix,falling)
    }else{
     const {x,y,z,size,turn}=spots[id]!
     pose.position.set(x,y,z);pose.rotation.set(0,turn,0);pose.scale.setScalar(size);pose.updateMatrix()
     matrix.multiplyMatrices(metres.matrix,pose.matrix)
    }
    mesh.setMatrixAt(n++,matrix)
   }
   publish(mesh,n)
  }
  let n=0
  for(const s of spots)if(state[s.id]===2){
   const size=stumpSize(s)
   pose.position.set(s.x,s.y+.31*size,s.z);pose.rotation.set(0,s.id*1.72,0);pose.scale.setScalar(size);pose.updateMatrix()
   stumps.setMatrixAt(n++,pose.matrix)
  }
  publish(stumps,n)
 }
 function draw(grove:Grove,now:number,t:number){
  down.tick(t)
  let changed=false
  for(let i=0;i<state.length;i++){
   const next=down.falling(i)?3:grove.cut(i)>now?2:grove.picked(i)>now&&trees[i]!.kind!=='maple'?1:0
   if(next!==state[i]||next===3)changed=true
   state[i]=next
  }
  if(changed)place()
 }
 draw(untouched,1,0)
 const stand={root,spots,draw,fell(id:number,yaw:number,t:number){const s=spots[id];if(s)down.fell(id,s,stumpSize(s),yaw,t)}}
 stands.set(home,stand)
 return stand
}
