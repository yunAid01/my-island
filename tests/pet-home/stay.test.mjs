import test from 'node:test'
import assert from 'node:assert/strict'
import {crew,sortPets,staysHome,validStay} from '../../src/world/pet-home/stay.ts'
import {homePets,travelPetVisitors} from '../../src/world/pets/travel-pet-visitors.ts'
import {parkPetVisitors} from '../../src/world/park/park-pet-play.ts'
import {publicPose,readPose} from '../../src/world/talk/pair.ts'
import {newcomers,rosters} from '../../src/world/pets/pet-looks.ts'

const family=['boksul','tiger','curl','dragon','nyang','tosil','mongsil','siru'],ids=list=>list.map(p=>p.id)
test('each pet stays or comes along on its own, and the choice reaches every list of walking pets',()=>{
 const state={role:0,loose:1_800_000_000,stay:['tiger',...newcomers]}
 assert.deepEqual(ids(homePets(state,'')),['tiger',...newcomers])
 assert.deepEqual(ids(travelPetVisitors(state,'')).filter(id=>rosters[0].slice(0,4).includes(id)),['boksul','curl','dragon'])
 assert.ok(!ids(parkPetVisitors(state)).includes('tiger'))
 assert.ok(ids(homePets({role:3,stay:['siru']},'kkuik')).includes('siru'))
})
test('without a choice everything is as before, and newcomers wait at the house',()=>{
 assert.deepEqual(sortPets({},family),{along:['boksul','tiger','curl','dragon','siru'],home:['nyang','tosil','mongsil'],school:[]})
 assert.deepEqual(sortPets({loose:1_800_000_000},family).along,[])
})
test('at most four walk along, and 시루 besides; those at the kindergarten make room',()=>{
 const all=sortPets({stay:[]},family)
 assert.deepEqual(all.along,['boksul','tiger','curl','dragon','siru']);assert.equal(all.home.length,3)
 const some=sortPets({stay:[],daycare:['tiger']},family)
 assert.deepEqual(some.school,['tiger']);assert.ok(some.along.includes('nyang')&&!some.home.includes('tiger'))
 assert.ok(staysHome({stay:['tiger']},'tiger'))
})
test('friends hear the list; a pet they do not know yet spoils nothing',()=>{
 for(const bad of ['tiger',['tiger','tiger'],['<b>'],[1],Array(17).fill('a')])assert.ok(!validStay(bad))
 const pose={role:2,zone:'home',seed:0,x:1,y:0,z:2,yaw:0,wave:false,action:'',age:1,stay:['tiger','someday']}
 const heard=readPose(JSON.parse(JSON.stringify(publicPose(pose))),0)
 assert.deepEqual(heard?.stay,['tiger','someday']);assert.deepEqual(ids(homePets(heard,'')).filter(id=>id==='tiger'),['tiger'])
 assert.equal(publicPose({...pose,stay:['<b>']}).stay,undefined);assert.equal(readPose({...pose,stay:['<b>']},0),null)
})
test('with more pets than seats in the bus everybody gets a turn',()=>{
 assert.deepEqual(crew(3,[0,1,4],5),[0,1,4])
 const places=[0,1,2,3,4,5,6,7],been=new Set()
 for(let k=0;k<2;k++){const on=crew(k,places,5);assert.equal(on.length,5);for(const p of on)been.add(p)}
 assert.equal(been.size,8)
})
