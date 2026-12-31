import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {friend} from '../../../src/render/people/friends.ts'
import {onlineVisitors} from '../../../src/render/people/online-visitors.ts'
import {friendLines} from '../../../src/render/fishing/angling/friend-lines.ts'

// The biggest world holds five. Only the seat beside one's own used to be drawn with a line.
test('every friend in a world of five shows rod, float and catch, two at the same time too',()=>{
 for(const role of [0,2,4]){
  const scene=new Scene(),local=[friend(scene,false),friend(scene,true)],before=new Set(scene.children)
  const guests=onlineVisitors(scene,local,role,5),lines=friendLines(scene),own=role-role%2
  const far=[0,1,2,3,4].filter(n=>n!==own&&n!==own+1),people=new Set(guests.ordered.map(a=>a?.root))
  const shown=()=>scene.children.filter(o=>!before.has(o)&&!people.has(o)&&o.visible&&!o.isPoints)
  const draw=(phase,t,seats=far)=>guests.draw(n=>({role:n,zone:'home',seed:0,x:n*9,y:1,z:140,yaw:0,wave:false,age:0,action:phase?'fish':'',
   ...(phase&&seats.includes(n)?{fishing:{phase,seconds:1.5,distance:3.4,level:0,net:false,...(phase==='caught'?{species:3}:{})}}:{})}),'home',0,t,.02,t,[],[],[],lines)
  draw('',1);const idle=shown().length
  draw('wait',2);const waiting=shown();assert.equal(waiting.length-idle,far.length,'one line each, seat '+role)
  for(const n of far)assert.ok(waiting.some(o=>Math.abs(o.position.x-n*9)<.5),'beside seat '+n)
  draw('caught',3);assert.equal(shown().length-idle,far.length)
  draw('caught',4,[far[0]]);assert.equal(shown().length-idle,1,'the others put theirs away')
  guests.hide();assert.equal(shown().filter(o=>far.some(n=>Math.abs(o.position.x-n*9)<.5&&o.position.z===140)).length,0,'gone with the friend')
 }
})
