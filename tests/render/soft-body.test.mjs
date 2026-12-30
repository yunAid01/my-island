import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Mesh,Scene,Vector3} from 'three'
import {bareArm,curveShirts,softArm,softClothes,softTorso} from '../../src/render/parts/soft-body.ts'
import {tailored} from '../../src/render/wardrobe/tailoring.ts'
import {friend} from '../../src/render/people/friends.ts'

const at=(x,y,z)=>softTorso(new Vector3(x,y,z))
test('the torso loses its corners and square shoulders, and stays mirrored',()=>{
 const corner=at(.36,.6,-.28);assert.ok(Math.hypot(corner.x,corner.z)<Math.hypot(.36,.28)-.02,'corners are pulled in')
 assert.ok(at(.4,.84,0).y<.84-.04,'shoulders fall');assert.equal(at(0,.84,0).y,.84)
 const a=at(.31,.7,.2),b=at(-.31,.7,.2)
 assert.ok(Math.abs(a.x+b.x)+Math.abs(a.y-b.y)+Math.abs(a.z-b.z)<1e-9)
 // Layers keep their order, so an outer cloth never sinks into the one below.
 for(let y=.3;y<.9;y+=.05)for(let t=0;t<6.3;t+=.2){
  const r=k=>{const p=at(k*.42*Math.cos(t),y,k*.33*Math.sin(t));return Math.hypot(p.x,p.z)}
  assert.ok(r(1.03)>r(1),`${y} ${t}`)
 }
})
test('bending keeps prints, tint and unit normals and shares the result',()=>{
 const p=new Group(),make=()=>tailored(p,'shirt',0x3399aa,0,.61,0,.855,.612,.663)
 const a=make(),b=make(),plain=a.geometry;softClothes(a,b)
 assert.equal(a.geometry,b.geometry);assert.notEqual(a.geometry,plain)
 for(const name of Object.keys(plain.attributes))assert.ok(a.geometry.getAttribute(name),name)
 const n=a.geometry.getAttribute('normal'),v=new Vector3()
 for(let i=0;i<n.count;i++)assert.ok(Math.abs(v.fromBufferAttribute(n,i).length()-1)<1e-3)
 const c=make();curveShirts(c);assert.ok(c.geometry.getAttribute('position').count>plain.getAttribute('position').count)
})
test('a bare arm thins into the wrist and returns to the plain sleeve',()=>{
 const p=new Group(),m=softArm(tailored(p,'shirt',0xffffff,0,0,0,.269,.32,.291),1),sleeve=m.geometry
 const low=g=>{const q=g.getAttribute('position');let w=0;for(let i=0;i<q.count;i++)if(q.getY(i)<-.4)w=Math.max(w,Math.abs(q.getZ(i)));return w}
 // Batching an arm makes a new mesh of the same geometry.
 const again=new Mesh(m.geometry,m.material);bareArm(again,true)
 assert.ok(low(again.geometry)<low(sleeve)*.85);assert.equal(bareArm(again,false).geometry,sleeve)
})
test('hands stay on the wrist: the sleeve reaches below the top of the hand',()=>{
 const actor=friend(new Scene(),false);actor.animate(1,0,false);actor.root.updateMatrixWorld(true)
 const arms=actor.root.getObjectByName('portrait-body').children.filter(o=>Math.abs(o.position.x)===.377)
 assert.equal(arms.length,2)
 for(const arm of arms){
  const hand=arm.children.find(m=>m.geometry?.name.startsWith('player-hand-')),sleeve=arm.children.find(m=>m.geometry?.name==='soft-sleeve')
  const top=-.291+hand.geometry.boundingBox.max.y*.256
  assert.ok(sleeve.position.y+sleeve.geometry.boundingBox.min.y*sleeve.scale.y<top-.03)
 }
})
