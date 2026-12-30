import test from 'node:test'
import assert from 'node:assert/strict'
import {petIdleClock,petSocialCues,socialDelay,socialPeriod} from '../src/world/pets/pet-social.ts'
import {dragonCare} from '../src/world/pets/dragon-care.ts'
const pos=(x,z=0,y=0)=>({x,y,z})
const first={...pos(1.1),index:0,dragon:false},second={...pos(2.5),index:1,dragon:true}
test('stationary time is bounded, resets on accepted movement, transitions and disallowed contexts',()=>{
 const clock=petIdleClock(),owner=pos(0)
 for(let i=0;i<270;i++)clock.advance('home/0',owner,1/60,true)
 assert.ok(clock.advance('home/0',owner,1/60,true)>socialDelay)
 assert.equal(clock.advance('home/0',pos(.04),1/60,true),0)
 assert.equal(clock.advance('ice/2',owner,1/60,true),0)
 assert.equal(clock.advance('ice/2',owner,12,true),.125,'stall does not skip the idle wait')
 assert.equal(clock.advance('ice/2',owner,1/60,false),0)
 clock.reset();assert.equal(clock.advance('ice/2',owner,1/60,true),0)
})
test('two visible neighbors face one another and reply to a greeting in order, without locomotion',()=>{
 const pets=[first,second],owner=pos(0),ground=()=>0
 assert.deepEqual(petSocialCues(owner,pets,socialDelay-.1,ground),[])
 const greet=petSocialCues(owner,pets,socialDelay+.75,ground),reply=petSocialCues(owner,pets,socialDelay+1.7,ground)
 assert.equal(greet.length,2);assert.ok(Math.abs(greet[0].yaw-Math.PI/2)<.001);assert.ok(Math.abs(greet[1].yaw+Math.PI/2)<.001)
 assert.ok(greet[0].pose);assert.equal(greet[1].pose,undefined);assert.ok(reply[1].pose)
 for(const pose of [greet[0].pose,reply[1].pose]){assert.equal(pose.hop,0);assert.equal(pose.shift,0);assert.equal(pose.spin,0)}
 assert.deepEqual(petSocialCues(owner,pets,socialDelay+3,ground),[])
 assert.equal(petSocialCues(owner,pets,socialDelay+socialPeriod+.6,ground)[0].index,1)
 const alone=petSocialCues(owner,[first],socialDelay+.8,ground);assert.equal(alone.length,1);assert.ok(alone[0].pose)
 assert.deepEqual(petSocialCues(owner,[second],socialDelay+.8,(x)=>x>1.4?0:null),[])
 assert.deepEqual(petSocialCues(pos(0,0,2),[first],socialDelay+.8,ground),[])
})
test('explicit dragon care remains busy until the existing care sequence ends',()=>{
 const care=dragonCare();assert.equal(care.busy(),false);care.react('play');assert.equal(care.busy(),true)
 care.advance(.8);assert.equal(care.busy(),true);care.advance(1);assert.equal(care.busy(),false)
})
