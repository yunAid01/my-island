import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {jobs,jobPose,roomStaff,staffMotion} from '../../src/render/staff/work-motions.ts'
import {shopCrew} from '../../src/world/shops/shop-crew.ts'
import {gardenHelpers} from '../../src/world/plaza/plaza-gardens.ts'
import {gardenHelperWork} from '../../src/render/plaza-gardens/garden-work.ts'

const rig=()=>({model:new Group(),head:new Group(),eyes:new Group(),arms:[new Group(),new Group()]})
test('all roles have distinct deterministic bounded work signatures and no travel',()=>{
 const signatures=new Set()
 for(const [name,j] of Object.entries(jobs)){
  const t=j.period*.5-j.offset,f=rig(),p=f.model.position.clone(),pose=jobPose(name,t)
  assert.equal(pose.work,1)
  signatures.add([pose.pitch,pose.yaw,pose.left,pose.right,pose.leftZ,pose.rightZ].map(n=>n.toFixed(4)).join(','))
  for(let x=0;x<120;x+=.125){
   const v=jobPose(name,x)
   assert.ok(v.work>=0&&v.work<=1&&v.left>=-1.5&&v.right>=-1.55&&Math.abs(v.leftZ)<=.85&&Math.abs(v.rightZ)<=.85)
  }
  staffMotion(f,name,t)
  assert.deepEqual(f.model.position.toArray(),p.toArray())
 }
 assert.equal(signatures.size,Object.keys(jobs).length)
 assert.ok(Object.keys(shopCrew).every(k=>Object.hasOwn(jobs,k)))
})

test('the espresso machine leaves the barista’s face clear beside the keeper',async()=>{
 const {cafeTeam,coffeeBar}=await import('../../src/render/staff/cafe-shift.ts')
 const {interiorClear}=await import('../../src/world/shops/shop-interiors.ts')
 const scene=new Group()
 cafeTeam(scene)(2)
 const host=scene.children.find(h=>h.visible&&h.name.startsWith('stroll-'))
 assert.equal(host.position.y,.24)
 assert.equal(interiorClear('cafe',host.position.x,host.position.z),false)
 assert.ok(host.position.x-coffeeBar.machineX>.64)
 assert.ok(coffeeBar.keeperX-host.position.x>1.38)
})

test('counter hosts use both working forearms while the two feet stay planted',async()=>{
 const {walkingHosts}=await import('../../src/render/residents/botta/botta.ts')
 const {cafeShift}=await import('../../src/render/staff/cafe-shift.ts')
 const hosts=walkingHosts(new Group(),true)
 for(const [i,host] of hosts.entries()){
  const stand=host.root.position.clone()
  const gestures=[new Set(),new Set()]
  for(let n=0;n<80;n++){
   cafeShift(hosts,i,n*.1)
   assert.deepEqual(host.root.position.toArray(),stand.toArray())
   assert.equal(hosts.filter(h=>h.root.visible).length,1)
   for(const [k,arm] of gestures.entries()){
    arm.add(host.bones[k+3].rotation.x.toFixed(2))
    assert.equal(host.bones[k+1].rotation.x,0)
   }
  }
  assert.ok(gestures.every(g=>g.size>10))
 }
})

test('a long visit allows work to resume with a moving torso and a planted stand',()=>{
 for(const name of Object.keys(jobs)){
  const f=rig(),body=new Group()
  body.add(f.head,...f.arms);f.model.add(body)
  f.model.position.set(-2,.24,3)
  const poses=new Set(),breath=new Set(),hands=new Set()
  for(let n=0;n<480;n++){
   const t=n/20
   roomStaff(f,name,t,{x:-1,z:4})
   if(n<100)continue
   poses.add(body.rotation.y.toFixed(3));breath.add(body.scale.y.toFixed(3))
   hands.add(f.arms[1].rotation.z.toFixed(3))
   assert.deepEqual(f.model.position.toArray(),[-2,.24,3])
   assert.ok(Math.abs(body.rotation.y)<.16&&Math.abs(body.scale.y-1)<.03)
  }
  assert.ok(poses.size>20&&breath.size>7&&hands.size>9,name)
 }
})
test('indoor keeper returns to greeting gradually on approach, then resumes work without shifting',()=>{
 const f=rig(),p=f.model.position.clone(),j=jobs.cafe,t=j.period*.5-j.offset
 roomStaff(f,'cafe',t)
 const work=f.arms[1].rotation.x
 roomStaff(f,'cafe',t+.02,{x:0,z:1})
 const easing=f.arms[1].rotation.x
 assert.ok(Math.abs(easing-work)<.3)
 for(let i=1;i<50;i++)roomStaff(f,'cafe',t+i*.04,{x:0,z:1})
 assert.ok(Math.abs(f.arms[1].rotation.x)<.3)
 for(let i=51;i<90;i++)roomStaff(f,'cafe',t+i*.04,{x:10,z:10})
 assert.ok(f.arms[1].rotation.x < -.4)
 assert.ok(f.model.position.equals(p))
})
test('garden helper stops turning to plant while visitor approaches, without moving its stand',()=>{
 const f=rig(),h=gardenHelpers[0];f.model.position.set(h.x,0,h.z)
 gardenHelperWork(f,h,7);const work=f.model.rotation.y
 for(let i=1;i<45;i++)gardenHelperWork(f,h,7+i*.04,{x:h.x,z:h.z+1})
 assert.ok(Math.abs(f.model.rotation.y-h.turn)<.04)
 assert.notEqual(work,h.turn);assert.deepEqual(f.model.position.toArray(),[h.x,0,h.z])
})

test('ride staff alternate real working arms and boarding paddle without duplicating the hand',async()=>{
 const {rideAttendants}=await import('../../src/render/people/park-attendants.ts')
 const {parkAttendants}=await import('../../src/world/park/park-social.ts')
 const scene=new Group(),tick=rideAttendants(scene)
 tick(5,undefined)
 for(const a of parkAttendants){
  const model=scene.getObjectByName('park-attendant-'+a.site)
  const left=model.getObjectByName('attendant-left-arm'),right=model.getObjectByName('attendant-right-arm'),paddle=model.getObjectByName('attendant-check-paddle')
  assert.ok(left&&right&&paddle&&right.visible&&!paddle.visible)
  const p=model.position.clone()
  tick(5.2,undefined,()=>true,{site:a.site,k:.8})
  assert.ok(!right.visible&&paddle.visible)
  assert.ok(model.position.equals(p))
  tick(5.4,undefined)
  assert.ok(right.visible&&!paddle.visible)
 }
})
