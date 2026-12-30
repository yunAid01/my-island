import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group} from 'three'
import {travelPetFollowers} from '../../src/render/travel/travel-pet-follow.ts'
import {travelPetVisitors} from '../../src/world/pets/travel-pet-visitors.ts'
import {additionalCompanions} from '../../src/app/motion/additional-companions.ts'

test('four near players retain distinct pets and one Siru, then hide disconnected or different-zone followers',()=>{
 const scene=new Scene(),roots=[0,1,2,3].map(i=>{const root=new Group();root.position.x=i*10;scene.add(root);return {root}})
 const f=travelPetFollowers(scene,.8)
 const owners=roots.map(({root},role)=>({root,pets:travelPetVisitors({role,daycare:role===2?['curl']:[]})}))
 f.walk(owners,.05,1,()=>true)
 for(const role of [0,1,2,3])assert.ok(scene.children.some(o=>o.visible&&o.name.startsWith('travel-pet-'+role+'-')))
 assert.equal(scene.children.filter(o=>o.visible&&o.name.endsWith('-siru')).length,1)
 assert.ok(Math.abs(scene.getObjectByName('travel-pet-3-siru').position.x-30)<4)
 assert.equal(scene.getObjectByName('travel-pet-2-curl'),undefined)
 f.walk(owners.slice(0,3),.05,2,()=>true)
 assert.equal(scene.getObjectByName('travel-pet-3-siru').visible,false)
 // Pair members use their existing pet team; only Siru and the remote pair need auxiliary rigs.
 const observer=additionalCompanions(scene,0,'kkuik',{ordered:roots})
 const poses=[1,2,3].map(role=>({role,zone:'home',seed:0,x:role*10,y:0,z:0,yaw:0,wave:false,action:'',age:0}))
 observer.walk(roots[0].root,poses,'home',0,.05,3,()=>0)
 assert.ok(scene.children.some(o=>o.visible&&o.name==='travel-pet-3-siru'))
 observer.walk(roots[0].root,poses.map(p=>({...p,zone:'moon'})),'home',0,.05,4,()=>0)
 assert.equal(scene.children.some(o=>o.visible&&o.name==='travel-pet-3-siru'),false)
})
