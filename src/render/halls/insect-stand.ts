import * as T from 'three'
import {bugKind,bugSpec,insects} from '../../world/nature/insects.ts'
import {bugsFrom,isBugKind} from '../../world/halls/save.js'
import type {Bed} from '../../world/halls/layout.ts'
import type {Joiner} from '../parts/house-kit.ts'
import {bugModel} from '../wildlife/insect-model.ts'
import {greens,lathe,mushroom,pad} from '../plaza-gardens/plants.ts'
import {bead,petal,stem} from './parts.ts'
import {daisy} from './heads.ts'
// A donated insect lives on a round wooden stand under a glass bell, on a bit
// of the ground it came from.
const soil=.52,bell=.84,wide=.37
export function insectStand(k:Joiner,id:number){
 const kind=bugKind(id),rare=bugSpec(id)?.rarity==='rare',tint=insects[id]!.color
 lathe(k,0x9a6a45,0,0,0,[[.3,0],[.33,.05],[.25,.1],[.2,.2],[.24,.38],[.41,.44],[.42,.5],[0,.5]],20);lathe(k,rare?0xe9b035:0xfff0c8,0,.435,0,[[.424,0],[.43,.03],[.42,.045]],20)
 k.box(0xfffaea,0,.3,.27,.26,.12,.03,{rx:-.35});bead(k,tint,[0,.31,.292],.034)
 lathe(k,kind==='dragonfly'?0x4fb8c6:kind==='firefly'?0x3f6a52:0x7fbf5a,0,.5,0,[[wide-.01,0],[wide-.04,.03],[0,.035]],20)
 if(kind==='dragonfly'){pad(k,.13,soil+.02,.12,.11,0x5dab57,1);pad(k,-.16,soil+.02,-.05,.08,0x6fbd62,3);for(let i=0;i<5;i++)stem(k,greens[i%4]!,[-.2+.05*i,soil,-.2],[-.24+.06*i,soil+.3+.06*(i%3),-.21],.011)}
 else if(kind==='beetle'||kind==='cicada'){k.within(0,soil+.1,-.15,{rz:Math.PI/2+.12},()=>lathe(k,0x8a5f40,0,-.24,0,[[0,0],[.085,0],[.095,.24],[.08,.48],[0,.48]],10));for(let i=0;i<6;i++)bead(k,i%2?0x7fb84f:0x5f9f46,[-.2+i*.08,soil+.18,-.15],.045,.5)}
 else if(kind==='firefly'){mushroom(k,-.17,soil,-.12,.24,0x7fe0a0,0xf4ffd8);mushroom(k,.16,soil,-.16,.17,0xb8f07a,0xf4ffd8)}
 else for(let i=0;i<6;i++){const a=i*1.05+.4,x=.24*Math.cos(a),z=.22*Math.sin(a)-.03,h=.13+.06*(i%3);if(kind==='ladybug'||kind==='grasshopper')petal(k,greens[i%4]!,[x,soil,z],.1,.2+h*.4,{rz:-x*2.4,rx:z*2.4});else{stem(k,0x5aa04c,[x,soil,z],[x,soil+h,z],.009);daisy([0xffffff,0xffb3c8,0xffd45c][i%3]!,0xf5a93c,7)(k,[x,soil+h,z],.055,1)}}
}
const glass=new T.MeshPhysicalMaterial({color:0xeafaff,transparent:true,opacity:.17,roughness:.04,depthWrite:false})
let dome:T.BufferGeometry|undefined
const domeForm=()=>dome??=new T.LatheGeometry([[wide,0],[wide,bell*.55],[wide*.93,bell*.75],[wide*.68,bell*.92],[wide*.3,bell],[0,bell+.01]].map(([x,y])=>new T.Vector2(x,y!+.5)),24)
/** The live insects and their glass, over the stands that `plantings` draws. */
export function vivaria(scene:T.Scene,floor:number){
 const alive=new Map<number,{root:T.Object3D,flap:(t:number)=>void,low:number}>(),bells=new T.InstancedMesh(domeForm(),glass,24+8),at=new T.Matrix4()
 bells.count=0;bells.renderOrder=6;bells.name='insect-bells';bells.frustumCulled=false;scene.add(bells)
 let list:readonly Bed[]=[]
 function bug(id:number){
  let b=alive.get(id)
  if(!b){const m=bugModel(id),root=new T.Group();root.add(m.root);root.name='own-bug-'+id;const box=new T.Box3().setFromObject(root)
   // Every wing stays inside the glass.
   const s=Math.min(1.15,.25/Math.max(box.max.x,-box.min.x,box.max.z,-box.min.z));m.root.scale.setScalar(s);box.min.y*=s;scene.add(root);alive.set(id,b={root,flap:m.flap,low:-box.min.y})}
  return b
 }
 return {
  show(beds:readonly Bed[],hidden=-1){
   list=beds.filter((b,i)=>i!==hidden&&isBugKind(b.kind));const here=new Set(list.map(b=>b.kind-bugsFrom))
   for(const [id,b] of alive)b.root.visible=here.has(id)
   list.forEach((b,i)=>bells.setMatrixAt(i,at.makeTranslation(b.x,floor,b.z)));bells.count=list.length;bells.instanceMatrix.needsUpdate=true
  },
  tick(t:number){
   for(const b of list){
    const id=b.kind-bugsFrom,kind=bugKind(id),m=bug(id),walks=/beetle|ladybug|grasshopper|cicada/.test(kind),a=t*(walks?.35:kind==='dragonfly'?.9:.55)+id*2.4
    const r=walks?.09:.1,hop=kind==='grasshopper'?.12*Math.max(0,Math.sin(t*2.1+id))**6:0
    m.root.position.set(b.x+r*Math.sin(a),floor+(walks?soil+.02+m.low+hop:soil+.42+.07*Math.sin(a*2+id)),b.z+.03+r*Math.cos(a));m.root.rotation.y=a+Math.PI/2;m.flap(t*(walks?.4:.9))
   }
  }
 }
}
