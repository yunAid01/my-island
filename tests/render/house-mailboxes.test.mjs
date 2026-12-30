import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3,Box3,Group,Raycaster} from 'three'
import {houseMailboxes} from '../../src/render/homes/house-mailboxes.ts'
import {mailboxAt,mailboxBlocked,mailStop} from '../../src/world/mail/mailbox.ts'
import {span,rise} from '../../src/world/harbor/harbor.ts'
import {selectGuestStorage} from '../../src/render/online/island-storage.ts'
import {neighborCottage} from '../../src/render/residents/home/neighbor-cottage.ts'
import {homeLots} from '../../src/world/talk/community.ts'
import {viewYaw} from '../../src/world/land/view.ts'

function village(full=false){
 const home=new Scene()
 const mail=houseMailboxes(home,full)
 home.scale.set(span,rise,span)
 home.updateMatrixWorld()
 return {home,mail}
}

test('both raised nameplates face the walking lane and their posts match the collision map',()=>{
 const {home}=village()
 for(const [owner,name] of ['윤꾸익','박꾸익'].entries()){
  const post=home.getObjectByName('mailbox-'+owner)
  const plate=post.getObjectByName(name)
  const center=post.getWorldPosition(new Vector3())
  assert.equal(mailboxAt(center.x,center.z),owner)
  assert.equal(mailboxBlocked(center.x,center.z),true)
  const bounds=new Box3().setFromObject(plate,true)
  assert.ok(bounds.min.z>center.z&&bounds.min.y>1)
  assert.ok(bounds.max.x-bounds.min.x>.7)
  const stop=mailStop(owner)
  assert.ok(stop.z>bounds.max.z)
  assert.ok(Math.abs(new Box3().setFromObject(post,true).min.y)<.02)
 }
})

test('delivery hinges the correct door, slides a letter inside and raises its flag, even across skipped frames',()=>{
 const {home,mail}=village()
 const first=home.getObjectByName('mailbox-0'),other=home.getObjectByName('mailbox-1')
 const door=first.getObjectByName('door'),flag=first.getObjectByName('flag')
 const letter=first.getObjectByName('letter')
 const rest=flag.rotation.x
 assert.equal(letter.visible,false)
 mail.deliver(0,31)
 mail.tick(31.75)
 assert.ok(door.rotation.x>1.2)
 assert.equal(letter.visible,true)
 assert.ok(letter.position.z>door.position.z)
 assert.equal(other.getObjectByName('letter').visible,false)
 assert.equal(other.getObjectByName('door').rotation.x,0)
 mail.tick(32.35)
 assert.ok(letter.position.z<door.position.z)
 mail.tick(33.5)
 assert.equal(door.rotation.x,0)
 assert.equal(letter.visible,false)
 assert.ok(flag.rotation.x>rest+.6)
 mail.deliver(0,34)
 mail.tick(34.75)
 assert.equal(letter.visible,true)
 mail.tick(55)
 assert.equal(letter.visible,false)
 assert.equal(door.rotation.x,0)
 assert.equal(flag.rotation.x,rest)
})

test('guest sessions see all four permanent nameplates and each letter reaches its own box',()=>{
 assert.equal(village().home.getObjectByName('mailbox-2'),undefined)
 selectGuestStorage(3)
 try{
  const {home,mail}=village(true)
  const houses=new Group()
  for(const [i,[x,z]] of homeLots.entries()){
   const lot=new Group()
   lot.position.set(x,0,z)
   lot.scale.y=1.41
   neighborCottage(lot,i)
   houses.add(lot)
  }
  houses.updateMatrixWorld(true)
  const towardEye=new Vector3(Math.sin(viewYaw),Math.tan(Math.PI/6),Math.cos(viewYaw)).normalize()
  const posts=[0,1,2,3].map(owner=>home.getObjectByName('mailbox-'+owner))
  for(const [owner,name] of ['윤꾸익','박꾸익','효선','혜린'].entries()){
   const post=posts[owner],center=post.getWorldPosition(new Vector3())
   assert.equal(mailboxAt(center.x,center.z,true),owner)
   assert.ok(Math.abs(new Box3().setFromObject(post,true).min.y)<.02)
   const plate=new Box3().setFromObject(post.getObjectByName(name),true)
   assert.ok(plate.min.z>center.z&&plate.max.z<mailStop(owner).z)
   for(const x of [plate.min.x,plate.max.x]){
    const ray=new Raycaster(new Vector3(x,plate.min.y,plate.max.z),towardEye)
    assert.equal(ray.intersectObject(houses,true).length,0)
   }
   mail.deliver(owner,owner*10)
   mail.tick(owner*10+.8)
   for(const [i,p] of posts.entries()){
    assert.equal(p.getObjectByName('letter').visible,i===owner)
    assert.equal(p.getObjectByName('door').rotation.x>1,i===owner)
   }
  }
 }finally{selectGuestStorage(0)}
})
