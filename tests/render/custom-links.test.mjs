import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {linkSurvey,planPath,planBridge,bridgeFloor,planFence} from '../../src/world/vehicles/custom-links.ts'
import {customLink,customFence} from '../../src/render/vehicles/custom-links.ts'
import {walkingGround} from '../../src/world/travel/journey.ts'
import {tideLine} from '../../src/world/harbor/marina.ts'

const plain={walk:(x,z)=>.07*x+.09*Math.sin(z),bed:(x,z)=>.07*x+.09*Math.sin(z),water:()=>null,dry:()=>true,blocked:()=>false}
const shore={walk:(x,z)=>Math.abs(x)<2?null:.06*x,bed:(x,z)=>Math.abs(x)<2?-3:.06*x,water:x=>Math.abs(x)<2?-1:null,dry:x=>Math.abs(x)>2.4,blocked:()=>false}

test('waypoint path follows terrain at all five transverse samples with attached edge thickness',()=>{
 const result=planPath(plain,[{x:0,z:0},{x:4,z:0},{x:7,z:3}],1.4,'brick')
 assert.equal(result.ok,true)
 for(const s of result.plan.stations)for(const p of s.across)assert.ok(Math.abs(p.y-plain.walk(p.x,p.z)-.026)<1e-9)
 const mesh=customLink(result.plan),g=mesh.children[0].geometry,positions=g.attributes.position,half=result.plan.stations.length*5
 for(let i=0;i<half;i++)assert.ok(Math.abs(positions.getY(i)-positions.getY(i+half)-.07)<1e-5)
 assert.equal(mesh.children.length,1)
})
test('crossing water, reserved footprints, sharp reversal and looping paths are rejected',()=>{
 assert.equal(planPath(shore,[{x:-5,z:0},{x:5,z:0}],1.4,'stone').ok,false)
 assert.equal(planPath({...plain,blocked:x=>x>1&&x<2},[{x:0,z:0},{x:4,z:0}],1.4,'stone').ok,false)
 assert.equal(planPath(plain,[{x:0,z:0},{x:4,z:0},{x:0,z:.3}],1.4,'stone').ok,false)
 assert.equal(planPath(plain,[{x:0,z:0},{x:4,z:0},{x:4,z:4},{x:0,z:4},{x:0,z:.3}],1.4,'stone').ok,false)
})
test('bridge deck joins both banks, has bed-founded piles, and exposes matching walking surface',()=>{
 const a={x:-4,z:0},b={x:4,z:0}
 const result=planBridge(shore,a,b,1.8,'timber')
 assert.equal(result.ok,true)
 const p=result.plan
 assert.equal(p.stations[0].center.y,shore.walk(a.x,a.z))
 assert.ok(Math.abs(p.stations.at(-1).center.y-shore.walk(b.x,b.z))<1e-9)
 for(const v of p.piles){assert.ok(v.bottom.y<shore.bed(v.bottom.x,v.bottom.z));assert.ok(v.top.y>v.bottom.y)}
 assert.ok(bridgeFloor(p,0,0)>-1)
 assert.equal(bridgeFloor(p,0,3),null)
 assert.equal(bridgeFloor(p,-4.1,0),null)
 assert.equal(bridgeFloor(p,4.1,0),null)
 const root=customLink(p); assert.equal(root.children.length,2)
 for(const m of root.children){assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));assert.ok(m.geometry.attributes.position.count<35000)}
})
test('dry-only, missing banks, blocked gaps and impossible steep bridge plans fail',()=>{
 assert.equal(planBridge(plain,{x:0,z:0},{x:5,z:0},1.5,'stone').ok,false)
 assert.equal(planBridge(shore,{x:0,z:0},{x:5,z:0},1.5,'stone').ok,false)
 assert.equal(planBridge({...shore,blocked:x=>Math.abs(x)<1}, {x:-4,z:0},{x:4,z:0},1.5,'stone').ok,false)
 assert.equal(planBridge({...shore,walk:(x,z)=>x>2?10:shore.walk(x,z)}, {x:-4,z:0},{x:4,z:0},1.5,'stone').ok,false)
})
test('actual Amazon terrain supports a path and a valid river bridge with the real sea datum',()=>{
 const s=linkSurvey('amazon',0)
 let path
 for(let z=-45;z<=45&&!path;z+=2)for(let x=-50;x<40&&!path;x+=2){
  const q=planPath(s,[{x,z},{x:x+3,z}],1.2,'stone');if(q.ok)path=q.plan
 }
 const result=planBridge(s,{x:-51,z:-24},{x:-5,z:-24},1.3,'timber')
 const bridge=result.ok?result.plan:null
 assert.ok(path,'a valid terrain-conforming path exists')
 for(const p of path.stations)assert.ok(Math.abs(p.center.y-(walkingGround('amazon',0,p.center.x,p.center.z)+.026))<1e-9)
 assert.ok(bridge,'a valid actual river crossing exists')
 assert.ok(bridge.piles.some(p=>p.bottom.y<tideLine))
 const meshes=customLink(bridge)
 assert.ok(new T.Box3().setFromObject(meshes).min.y<tideLine)
})
test('fence posts are rooted on graded soil without floating crossbars or water spans',()=>{
 const f=planFence(plain,[{x:0,z:0},{x:4,z:0},{x:5,z:3}])
 assert.ok(f)
 for(const p of f.posts)assert.equal(p.y,plain.walk(p.x,p.z))
 const box=new T.Box3().setFromObject(customFence(f))
 assert.ok(box.min.y<0&&box.max.y>.9)
 assert.equal(planFence(shore,[{x:-4,z:0},{x:4,z:0}]),null)
})