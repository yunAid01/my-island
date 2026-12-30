import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {petTeams} from '../../src/render/pets/pet-teams.ts'
import {openProfile} from '../../src/render/online/profile.ts'
import {travelPetFollowers} from '../../src/render/travel/travel-pet-follow.ts'
import {travelPetVisitors} from '../../src/world/pets/travel-pet-visitors.ts'
import {publicPose,readPose} from '../../src/world/talk/pair.ts'
const pose=role=>({role,zone:'home',seed:0,x:0,y:0,z:0,yaw:0,wave:false,action:'',age:0})
const shown=(root)=>{let found=false;root.traverseVisible(o=>{if(o.name==='pet-charm')found=true});return found}
test('owned jewelry attaches to animated rigs, restores and syncs only visible cosmetics to all four roles',async()=>{
 const profile=await openProfile(0,null,{getItem:()=>null,setItem(){}},()=>{})
 profile.state.home.petRack={owned:[46,47],wearing:{},jewels:{boksul:46},trails:[],trail:-1}
 const scene=new Scene(),team=petTeams(scene,profile)
 team.rail({rack:()=>profile.state.home.petRack,wear:()=>false})
 assert.ok(shown(team.model(0,'boksul').root))
 assert.ok(!shown(team.model(1,'park').root))
 const packet=publicPose({...pose(2),...team.packet(0),petRack:profile.state.home.petRack})
 assert.deepEqual(packet.companionJewels,{boksul:46})
 assert.ok(!('petRack' in packet))
 assert.equal(readPose({...packet,companionJewels:{park:46}},0),null)
 assert.equal(readPose({...packet,companionJewels:{boksul:999}},0),null)
 const owners=[0,1,2,3].map(role=>{
  const root=new Scene()
  root.position.x=role*8
  scene.add(root)
  const p=publicPose({...pose(role),companionJewels:role%2?{park:47}:{boksul:46}})
  return {root,pets:travelPetVisitors(readPose(p,(role+1)%4))}
 })
 const followers=travelPetFollowers(scene,.8);followers.walk(owners,.05,0,()=>true)
 for(const role of [0,1,2,3])assert.ok(shown(scene.getObjectByName('travel-pet-'+role+'-'+(role%2?'park':'boksul'))))
 assert.ok(!shown(scene.getObjectByName('travel-pet-3-siru')))
 delete profile.state.home.petRack.jewels.boksul
 team.refresh()
 assert.equal(team.packet(0).companionJewels,undefined)
 assert.ok(!shown(team.model(0,'boksul').root))
 team.observe({role:1,companionJewels:{park:47}})
 assert.ok(shown(team.model(1,'park').root))
 assert.deepEqual(profile.state.home.petRack.wearing,{})
})
