import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3,Matrix4,Quaternion} from 'three'
import {playerHandForm} from '../../src/render/people/player-hand.ts'
import {shell} from '../../src/render/wardrobe/tailoring.ts'
import {friend} from '../../src/render/people/friends.ts'
import {applyAvatar} from '../../src/render/people/player-avatar.ts'
import {friendAvatars} from '../../src/world/wardrobe/avatar.ts'

test('one smooth closed mirrored hand integrates thumb and fingertips with fewer triangles than the two old mitts',()=>{
 const old=shell('mitt'),left=playerHandForm(1),right=playerHandForm(-1)
 for(const g of [left,right]){
  const p=g.getAttribute('position'),normals=g.getAttribute('normal'),tri=g.index.array,counts=new Map()
  const a=new Vector3(),b=new Vector3(),c=new Vector3()
  let volume=0
  assert.ok(tri.length<2*old.index.count)
  for(let i=0;i<tri.length;i+=3){
   a.fromBufferAttribute(p,tri[i]);b.fromBufferAttribute(p,tri[i+1]);c.fromBufferAttribute(p,tri[i+2])
   volume+=a.dot(b.cross(c))/6
   for(let k=0;k<3;k++){
    const u=tri[i+k],v=tri[i+(k+1)%3],key=Math.min(u,v)+':'+Math.max(u,v)
    counts.set(key,(counts.get(key)??0)+1)
   }
  }
  assert.ok(volume>.35&&volume<.7)
  assert.ok([...counts.values()].every(v=>v===2),'no disconnected thumb or surface opening')
  for(let j=0;j<normals.count;j++)assert.ok(Math.abs(a.fromBufferAttribute(normals,j).length()-1)<1e-5)
  const box=g.boundingBox
  assert.ok(box.min.y>-.54&&box.max.y===.6875,'the wrist runs on into the sleeve')
  assert.ok(box.min.z>=-.5&&box.max.z<=.6)
 }
 assert.equal(playerHandForm(-1),right)
 assert.ok(Math.abs(left.boundingBox.min.x+right.boundingBox.max.x)<1e-6)
 assert.ok(right.boundingBox.max.x>.6&&right.boundingBox.min.x>-.51,'inner thumb has its own silhouette')
})

test('selected characters keep the same shared hand meshes, anchored at the established tool socket',()=>{
 for(const park of [false,true]){
  const actor=friend(new Scene(),park),root=actor.root,body=root.getObjectByName('portrait-body')
  const arms=body.children.filter(o=>Math.abs(o.position.x)===.377)
  const grip=root.getObjectByName('held-tool')
  for(const avatar of [undefined,...friendAvatars]){
   applyAvatar(root,avatar);actor.animate(1.25,1,true,.05,'rod')
   root.updateMatrixWorld(true)
   for(const [i,arm] of arms.entries()){
    const hands=arm.children.filter(m=>m.geometry?.name.startsWith('player-hand-'))
    assert.equal(hands.length,1);assert.equal(hands[0].count,1)
    assert.equal(hands[0].geometry,playerHandForm(i?1:-1))
    const m=new Matrix4();hands[0].getMatrixAt(0,m)
    assert.ok(new Vector3().setFromMatrixPosition(m).distanceTo(new Vector3(0,-.291,0))<1e-6)
    if(!i)assert.ok(arm.localToWorld(new Vector3(0,-.291,0)).distanceTo(grip.getWorldPosition(new Vector3()))<1e-6)
   }
  }
  actor.ridePose(1,new Quaternion())
  const rig=root.getObjectByName('riding-limbs')
  assert.equal(rig.getObjectsByProperty('name','mitt').length,2)
  for(const hand of rig.getObjectsByProperty('name','mitt'))assert.ok(hand.geometry.name.startsWith('player-hand-'))
  actor.animate(2,0,false)
  actor.snack({kind:'tea',age:1.25})
  for(const s of [-1,1])assert.equal(root.getObjectByName('snack-hand-'+s).geometry,playerHandForm(s))
 }
})

test('thumb clears the palm and two shallow valleys separate the three curled pads',()=>{
 const g=playerHandForm(-1),p=g.attributes.position
 const bottom=(x)=>Math.min(...Array.from({length:p.count},(_,i)=>Math.abs(p.getX(i)-x)<.045?p.getY(i):1))
 assert.ok(g.boundingBox.max.x>.71)
 for(const side of [-1,1]){
  const valley=bottom(.111*side)
  assert.ok(valley<-.38&&valley>bottom(0)+.042&&valley>bottom(.22*side)+.022)
 }
})
