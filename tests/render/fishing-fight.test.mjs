import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,Vector3} from 'three'
import {angling} from '../../src/render/angling.ts'

function rig(){
 const scene=new Scene(),actor=new Group();scene.add(actor)
 const rod=angling(scene)
 const at=name=>{scene.updateMatrixWorld(true);return actor.worldToLocal(scene.getObjectByName(name).getWorldPosition(new Vector3()))}
 return {scene,actor,rod,at,obj:name=>scene.getObjectByName(name)}
}
const fight=(o={})=>({lateral:0,heading:1,speed:.3,submerged:false,burst:false,strike:-1,...o})


test('a fight follows the fish across the water while the bite alone stays put',()=>{
 const {actor,rod,at,obj}=rig()
 rod(actor,'bite',1,0,0,4,'',false,undefined,'basic','basic',0xffffff,fight({lateral:-1.05}))
 const left=at('cast-float')
 rod(actor,'bite',1.1,0,0,4,'',false,undefined,'basic','basic',0xffffff,fight({lateral:1.05}))
 const right=at('cast-float')
 assert.ok(right.x-left.x>1.6,'fish pulls the float across '+(right.x-left.x))
 assert.ok(Math.abs(right.y)<.3,'the line meets the fish at the surface '+right.y)
 assert.equal(obj('mystery-fish').visible,true,'the hooked fish swims in view')
 assert.equal(obj('cast-float').visible,false)
 const shadow=obj('fight-shadow')
 assert.equal(shadow.visible,true)
 assert.ok(Math.abs(at('fight-shadow').x-right.x)<.6,'fish shadow sits at the hook')
 rod(actor,'bite',1.2,0,0,4)
 assert.equal(obj('fight-shadow').visible,false,'no fish shown before the strike')
})

test('the rod bends further and towards the side the fish runs to',()=>{
 const {actor,rod,obj}=rig()
 const tip=()=>{const m=obj('rod-line'),q=new Vector3(),p=new Vector3();const M=new (m.matrixWorld.constructor)();m.getMatrixAt(7,M);p.setFromMatrixPosition(M);return p}
 rod(actor,'bite',2,0,0,4,'',false,undefined,'basic','basic',0xffffff,fight({lateral:0,speed:.1}))
 const calm=tip()
 rod(actor,'bite',2,0,0,4,'',false,undefined,'basic','basic',0xffffff,fight({lateral:1,speed:.9,burst:true}))
 const run=tip()
 assert.ok(run.y<calm.y-.05,'a running fish loads the rod '+calm.y+' '+run.y)
 assert.ok(run.x>calm.x+.03,'the tip leans towards the fish '+calm.x+' '+run.x)
})

test('a good strike makes the fish leap clear of the water on a ballistic arc',()=>{
 const {actor,rod,at,obj}=rig()
 const ys=[]
 for(const s of [0,.1,.275,.45,.55,.7]){
  rod(actor,'bite',3+s,0,0,4,'',false,undefined,'basic','basic',0xffffff,fight({strike:s}))
  ys.push(at('mystery-fish').y)
 }
 assert.ok(ys[2]>ys[1]&&ys[2]>ys[3],'rises then falls '+ys)
 assert.ok(Math.abs(ys[2]-.37)<.12,'peak near v²/2g for a 0.55 s hang '+ys[2])
 assert.ok(ys[5]<.3,'back at the surface after the jump '+ys[5])
})

test('a diving fish leaves only its shadow and drags the line under',()=>{
 const {actor,rod,at,obj}=rig()
 rod(actor,'bite',1,0,0,4,'',false,undefined,'basic','basic',0xffffff,fight({submerged:true}))
 assert.equal(obj('mystery-fish').visible,false)
 assert.equal(obj('fight-shadow').visible,true)
 assert.ok(at('cast-float').y<-.3)
})
test('the fight camera stands behind the angler and keeps the lane clear of the head',async()=>{
 const {PerspectiveCamera,Vector3:V}=await import('three')
 const {frameFight,watchFight,fightLane}=await import('../../src/render/fishing-view.ts')
 for(const aspect of [16/9,390/844])for(const yaw of [0,2.1]){
  const lens=new PerspectiveCamera(43,aspect,.1,360),shot={x:3,y:1,z:-2,yaw,water:.6,distance:4.75}
  lens.position.set(9,9,9);watchFight(shot);frameFight(lens,.016)
  const first=fightLane()
  for(let i=0;i<80;i++)frameFight(lens,.05)
  const behind=(lens.position.x-3)*Math.sin(yaw)+(lens.position.z+2)*Math.cos(yaw)
  assert.ok(behind<-5)
  const lane=fightLane();lens.updateMatrixWorld()
  const head=new V(3,2.9,-2).project(lens)
  assert.ok(Math.abs(first.left-lane.left)+Math.abs(first.y-lane.y)<.001,'spots hold still while the camera travels')
  assert.ok(lane.left>.01&&lane.right<.99&&lane.right-lane.left>.45,JSON.stringify(lane))
  assert.ok((1-head.y)/2>lane.y,'head stays below the lane')
  const end=side=>new V(3+Math.sin(yaw)*4.75-Math.cos(yaw)*side,.65,-2+Math.cos(yaw)*4.75+Math.sin(yaw)*side).project(lens)
  assert.ok(Math.abs(end(-2).y-end(2).y)<.002,'the lane is level on screen')
  assert.ok(Math.abs(head.x-end(0).x)>.03,'the head is to one side of the fish')
  watchFight()
  const before=lens.position.clone()
  for(let i=0;i<80;i++){lens.position.set(0,9,9);frameFight(lens,.05)}
  assert.ok(lens.position.distanceTo(before)>1,'hands the camera back afterwards')
  assert.ok(lens.position.distanceTo(new V(0,9,9))<.01)
 }
})

test('nothing about the hooked fish hints at its species until it is landed',()=>{
 const {actor,rod,obj}=rig(),looks=[]
 for(const [name,color] of [['귤빛돔',0xf48245],['달비늘 고래',0x3355ff]]){
  rod(actor,'bite',1,0,color,4,name,false,undefined,'basic','basic',0xffffff,fight())
  assert.equal(obj('cast-catch').visible,false)
  const m=obj('mystery-fish')
  looks.push([m.children.map(c=>c.geometry.uuid+c.material.color.getHex()).join(),m.scale.toArray().join()])
 }
 assert.deepEqual(looks[0],looks[1])
 rod(actor,'caught',1.5,0,0xf48245,4,'귤빛돔')
 assert.equal(obj('cast-catch').visible,true);assert.equal(obj('mystery-fish').visible,false)
})

test('the shot takes the shoulder nothing stands behind, and clips what is left',async()=>{
 const T=await import('three'),{clearestStance,frameFight,watchFight}=await import('../../src/render/fishing-view.ts')
 const lens=new T.PerspectiveCamera(43,16/9,.1,360),shot={x:0,y:0,z:0,yaw:0,water:0,distance:4.75}
 const wall=(x,z=-3.4,w=2.6)=>{const scene=new T.Scene(),m=new T.Mesh(new T.BoxGeometry(w,7,.4),new T.MeshBasicMaterial());m.position.set(x,3,z);scene.add(m);scene.updateMatrixWorld(true);return scene}
 assert.equal(clearestStance({...shot,scene:new T.Scene()},lens),1)
 // Facing +z the rod shoulder is towards -x.
 assert.equal(clearestStance({...shot,scene:wall(-2)},lens),1,'what is not drawn does not count')
 assert.notEqual(clearestStance({...shot,scene:wall(-3,.9,5)},lens),1)
 watchFight();for(let i=0;i<90;i++)frameFight(lens,.05)
 watchFight({...shot,scene:wall(0)});for(let i=0;i<90;i++)frameFight(lens,.05)
 lens.updateMatrixWorld()
 const depth=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(lens.matrixWorldInverse).z*-1
 assert.ok(depth(0,1,-3.4)<lens.near,'the wall behind you is not drawn')
 for(const p of [[0,2.6,-.6],[-.8,1.4,-.5],[.8,1.4,-.5]])assert.ok(depth(...p)>lens.near,'you are always whole')
 watchFight();for(let i=0;i<120;i++)frameFight(lens,.05);assert.equal(lens.near,.1)
})

test('the pale fish swims right through the timing spots on screen',async()=>{
 const {PerspectiveCamera}=await import('three'),{frameFight,watchFight,fightLane}=await import('../../src/render/fishing-view.ts')
 for(const aspect of [16/9,390/844]){
  const {actor,rod,at,obj}=rig(),lens=new PerspectiveCamera(43,aspect,.1,360),{x,y,z}=actor.position
  watchFight();for(let i=0;i<90;i++)frameFight(lens,.05)
  watchFight({x,y,z,yaw:actor.rotation.y,water:0,distance:4+1.3});for(let i=0;i<90;i++)frameFight(lens,.05)
  lens.updateMatrixWorld();const lane=fightLane()
  for(const place of [0,.25,.5,.75,1]){
   rod(actor,'bite',1,0,0,4,'',false,undefined,'basic','basic',0xffffff,fight({lateral:-(2*place-1)*lane.half}))
   const p=at('mystery-fish').project(lens)
   assert.ok(Math.abs((p.x+1)/2-(lane.left+(lane.right-lane.left)*place))<.012,aspect+' across '+place)
   assert.ok(Math.abs((1-p.y)/2-lane.y)<.02,aspect+' height '+((1-p.y)/2-lane.y))
  }
  assert.ok(obj('mystery-fish').visible)
 }
 watchFight()
})
