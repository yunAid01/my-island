import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3,Group} from 'three'
import {clubModel} from '../../../src/render/residents/club/model.ts'
import {neighborModel} from '../../../src/render/residents/visual/neighbor-model.ts'
import {residents} from '../../../src/world/residents/roster/neighbors.ts'
import {playerHandForm} from '../../../src/render/people/player-hand.ts'
import {snackMotion} from '../../../src/render/plaza/snack-motion.ts'

// Count topological components within a baked sleeve without changing the
// material/draw batching: one continuous palm, no separate finger tubes.
function islands(g){
 const p=g.attributes.position,parents=Array.from({length:p.count},(_,i)=>i)
 function find(i){while(parents[i]!==i)i=parents[i];return i}
 for(let i=0;i<g.index.count;i+=3){
  const a=find(g.index.getX(i))
  for(const j of [i+1,i+2])parents[find(g.index.getX(j))]=a
 }
 const counts=new Map()
 for(let i=0;i<p.count;i++){const a=find(i);counts.set(a,(counts.get(a)??0)+1)}
 return [...counts.values()]
}
test('home and club residents use one shared closed hand surface in their existing sleeve draw',()=>{
 const expected=playerHandForm(-1).attributes.position.count
 const models=[...residents.flat().map(spec=>neighborModel(new Scene(),spec)),...['taeyoung','beomjin','seoyeon'].map(k=>clubModel(new Scene(),k))]
 for(const model of models){
  const name=model.root.name.startsWith('club-')?'folk-sleeve':'neighbor-sleeve'
  for(const [side,hand] of [[-1,model.rightHand],[1,model.leftHand]]){
   assert.ok(Math.abs(hand.position.length()-.375)<1e-6)
   assert.ok(hand.position.x*side>.075&&hand.position.y<-.34&&hand.position.z>.07)
   assert.deepEqual(hand.parent.position.toArray(),[side*.377,.81,0])
   const mesh=hand.parent.getObjectByName(name),parts=islands(mesh.geometry)
   assert.equal(parts.filter(v=>v===expected).length,1,'one continuous palm')
   assert.deepEqual(parts.filter(v=>v!==expected).sort((a,b)=>a-b),[60,72],'one forearm and one rolled sleeve')
   assert.equal(hand.parent.children.filter(o=>o.isMesh).length,1)
  }
  model.animate(0,0,false);const before=model.rightHand.getWorldPosition(new Vector3())
  model.animate(1.7,1,true);const after=model.rightHand.getWorldPosition(new Vector3())
  assert.ok(before.distanceTo(after)>.01)
 }
})
test('resident tea uses exactly one hand mesh per wrist, not a separate thumb bead',()=>{
 const body=new Group(),head=new Group();body.add(head);head.position.y=1.45
 const tea=snackMotion(body,head,[],0x88c7b1);tea.pose({kind:'tea',age:1.25})
 const rig=body.getObjectByName('host-sip')
 for(const s of [-1,1])assert.equal(rig.getObjectByName('snack-hand-'+s).geometry,playerHandForm(s))
 assert.equal(rig.children.filter(m=>m.isMesh).length,2)
 tea.hide();assert.equal(rig.visible,false)
})
