import test from 'node:test'
import assert from 'node:assert/strict'
import {siruOwner,travelPetVisitors,travelPetSlot} from '../src/world/pets/travel-pet-visitors.ts'
import {publicPose,readPose} from '../src/world/talk/pair.ts'
const pose=role=>({role,zone:'home',seed:0,x:0,y:0,z:0,yaw:0,wave:false,action:'',age:0})
test('all four roles have stable distinct companion slots; Siru belongs only to the actual Hyerin role',()=>{
 const all=[0,1,2,3].flatMap(role=>travelPetVisitors({role}))
 assert.equal(all.filter(p=>p.id==='siru').length,1)
 assert.equal(all.find(p=>p.id==='siru').role,3)
 assert.equal(new Set(all.map(p=>travelPetSlot(p.role,p.id))).size,all.length)
 assert.deepEqual([0,1,2,3].filter(r=>siruOwner('hyoseon-hyerin',r)),[1])
 assert.deepEqual([0,1,2,3].filter(r=>siruOwner('gang-park-park-min',r)),[])
 assert.equal(travelPetVisitors({role:3,daycare:['park']}).some(p=>p.id==='park'),false)
})
test('public appearance shares only valid visible pet looks, never profile and private wardrobe fields',()=>{
 const p=publicPose({...pose(2),petOutfits:{tiger:'star'},daycare:['curl'],yard:[],profile:'secret'})
 assert.deepEqual(p.companionLooks,{tiger:'star'})
 assert.deepEqual(p.daycare,['curl'])
 for(const field of ['petOutfits','yard','profile'])assert.ok(!(field in p))
 const read=readPose(p,0)
 assert.equal(travelPetVisitors(read).find(v=>v.id==='tiger').look,'star')
 assert.equal(travelPetVisitors(read).some(v=>v.id==='curl'),false)
 assert.equal(readPose({...p,companionLooks:{park:'star'}},0),null)
 assert.equal(readPose({...p,companionLooks:{tiger:'unknown'}},0),null)
})
