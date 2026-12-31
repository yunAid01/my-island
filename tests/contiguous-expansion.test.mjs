import {stageFloor} from '../src/world/expedition/raft.ts'
import {bridgeFloor} from '../src/world/expedition/ice-bridge.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {ids,height} from '../src/world/land/terrain.ts'
import {spanFor} from '../src/world/land/scale.ts'
import {ground,walkingGround,advance} from '../src/world/travel/journey.ts'
import {expeditionGrid,expeditionGridPoint,expeditionHeight,skyExpandedRadius,skyExpandedTop} from '../src/world/travel/expedition-expansion.ts'
import {peaks,rim} from '../src/world/sky/sky.ts'
import {mesa} from '../src/render/land/mesa.ts'
const grid=121,step=.35

test('all eight old island footprints stay unchanged; actual contiguous new walking area is roughly doubled',()=>{
 for(const id of ids.slice(1)){
  const span=spanFor(id),next=new Uint8Array(grid*grid),seen=new Uint8Array(next.length),queue=[]
  let before=0,after=0
  for(let j=0;j<grid;j++)for(let i=0;i<grid;i++){
   const x=(i-60)*step*span,z=(j-60)*step*span,k=j*grid+i
   const p=ground(id,0,x,z,false,true),q=walkingGround(id,0,x,z)
   if(q!==null){after++;next[k]=1}
   if(p!==null){before++
    // The ice bridge rests on both banks: its deck lies over them and its rails close the sides.
    // So do the landing stages of the rafts.
    if(id==='ice'&&bridgeFloor(0,x,z)!==undefined||id==='amazon'&&stageFloor(0,x,z)!==undefined)assert.ok(q===null||q>=p);else assert.equal(q,p,id+' old floor preserved')
    seen[k]=1;queue.push(k)}
  }
  for(let a=0;a<queue.length;a++){
   const k=queue[a],i=k%grid,j=Math.floor(k/grid)
   for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
    const x=i+u,z=j+v
    if(x<0||x>=grid||z<0||z>=grid)continue
    const q=z*grid+x
    if(next[q]&&!seen[q]){seen[q]=1;queue.push(q)}
   }
  }
  const ratio=after/before
  assert.ok(ratio>=1.7&&ratio<=2.35,id+' '+ratio.toFixed(3))
  assert.ok((after-queue.length)/after<.001,id+' sampled detached share')
 }
})
test('core terrain grid nodes preserved; new mesh sample shore never lowers original walkable height',()=>{
 const {segments,coreCells,oldStep,size}=expeditionGrid
 assert.equal(expeditionGridPoint(0),-size/2)
 assert.equal(expeditionGridPoint(segments),size/2)
 for(let d=-coreCells;d<=coreCells;d++)assert.ok(Math.abs(expeditionGridPoint(segments/2+d)-d*oldStep)<1e-10)
 for(const id of ids.filter(v=>!['home','sky','deep'].includes(v))){
  for(let x=-12;x<=12;x+=.61)for(let z=-12;z<=12;z+=.61){
   const old=height(id,x,z,3)
   if(old>=-.39)assert.equal(expeditionHeight(id,x,z,3),old)
  }
 }
})
test('new cloud shelf meshes retain every pre-existing top vertex and add a real continuous annulus',()=>{
 for(const [cx,cz,r,h] of peaks){
  const phase=cx+cz,old=new T.Group(),fresh=new T.Group()
  mesa(old,r,phase);mesa(fresh,r,phase,undefined,{cx,cz,seed:0})
  const a=old.children[0].geometry.attributes.position,b=fresh.children[0].geometry.attributes.position
  assert.ok(b.count>a.count)
  for(let i=0;i<33*112*3;i++)assert.equal(a.array[i],b.array[i])
  assert.ok(b.array.every(Number.isFinite))
  for(let q=0;q<30;q++){
   const angle=q/30*2*Math.PI,inner=r*rim(angle,phase),outer=skyExpandedRadius(cx,cz,r,angle,0)
   assert.ok(outer>=inner)
   const x=cx+Math.cos(angle)*outer,z=cz+Math.sin(angle)*outer
   assert.ok(Number.isFinite(skyExpandedTop(cx,cz,r,h,x,z,0)))
  }
 }
})
test('actual player advance can enter the added coastline; the home remains unchanged',()=>{
 const id='squirrel',span=spanFor(id)
 let moved=false
 for(let z=-16;z<=16&&!moved;z+=.4)for(let x=-16;x<=16&&!moved;x+=.4){
  const a=x*span,b=z*span
  if(ground(id,0,a,b)!==null||walkingGround(id,0,a,b)===null)continue
  const p=advance(id,0,a,b,1,0,.05)
  if(p.x!==a){assert.equal(p.y,walkingGround(id,0,p.x,p.z));moved=true}
 }
 assert.ok(moved)
 for(let z=-20;z<20;z+=2)for(let x=-20;x<20;x+=2)
  assert.equal(walkingGround('home',0,x,z),ground('home',0,x,z,false,true))
})
import {expeditionOverviewExtent} from '../src/world/travel/expedition-expansion.ts'
test('full expedition overview frames expanded shore at portrait and landscape aspect',()=>{
 for(const aspect of [390/844,1,16/9]){const h=expeditionOverviewExtent(aspect);assert.ok(h>=17.1*Math.SQRT2);assert.ok(h*aspect>=18.1*Math.SQRT2-.000001)}
})
