import {InstancedMesh,Matrix4,type Object3D} from 'three'
import type {FreePlot} from '../../world/farming/free-farm-save.js'
import {toWorld} from '../../world/homestead/isle-frame.ts'

// Wild grass is decorative, not a collectible. Suppress its rooted instance
// only while that soil is tilled. Home grass matrices store game-world
// coordinates (the parent and the reciprocal grass scale cancel).
export function privateGrassMask(scene:Object3D){
 let lastRoot:Object3D|undefined,last=''
 const hidden=new Map<InstancedMesh,Map<number,Matrix4>>()
 return (plots:readonly FreePlot[])=>{
  const root=lastRoot??scene.getObjectByName('wild-grass')
  if(!root)return
  const local=plots.filter(p=>p.region==='home'&&p.seed===0)
  const stamp=local.map(p=>p.x+','+p.z).join(';')
  if(root===lastRoot&&stamp===last)return
  for(const [mesh,items] of hidden){
   for(const [index,matrix] of items)mesh.setMatrixAt(index,matrix)
   mesh.instanceMatrix.needsUpdate=true
  }
  hidden.clear();lastRoot=root;last=stamp
  const beds=local.map(p=>toWorld(p.x,p.z))
  // Stones and posies of the outer lawn clumps make way for a private plot too.
  for(const child of [...root.children,...['lawn-stones','lawn-blooms'].map(name=>scene.getObjectByName(name))]){
   if(!(child instanceof InstancedMesh)||!local.length)continue
   const items=new Map<number,Matrix4>()
   const matrix=new Matrix4()
   for(let i=0;i<child.count;i++){
    child.getMatrixAt(i,matrix)
    const {12:x,14:z}=matrix.elements
    if(!beds.some(p=>Math.abs(p.x-x!)<=1.65&&Math.abs(p.z-z!)<=1.65))continue
    items.set(i,matrix.clone())
    // The grass vertex shader has wind displacement; move the root well
    // below the scene as well as collapsing its geometry.
    child.setMatrixAt(i,new Matrix4().makeScale(0,0,0).setPosition(x!,-1000,z!))
   }
   if(items.size){hidden.set(child,items);child.instanceMatrix.needsUpdate=true}
  }
 }
}
