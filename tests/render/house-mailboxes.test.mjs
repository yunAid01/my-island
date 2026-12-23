import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3,Box3} from 'three'
import {houseMailboxes} from '../../src/render/house-mailboxes.ts'
import {mailboxAt,mailboxBlocked,mailStop} from '../../src/world/mailbox.ts'
import {span,rise} from '../../src/world/harbor.ts'

function village(){
 const home=new Scene()
 const mail=houseMailboxes(home)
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
