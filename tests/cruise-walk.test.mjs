import test from 'node:test'
import assert from 'node:assert/strict'
import {aboard,callAt,frontRest,hillRest,onBoard,petSeat,riderSeat,shipAt,turnTime} from '../src/world/cruise/timetable.ts'
import {ship} from '../src/world/cruise/route.ts'
import {aboardAt,clearOn,crossing,dock,inside,hiddenOnDeck,route,step} from '../src/world/cruise/stroll.ts'
import {waitingSeat} from '../src/world/cruise/ports.ts'
import {trail,heel} from '../src/world/cruise/trail.ts'
import {onFoot} from '../src/render/cruise/on-foot.ts'
import {strollers} from '../src/render/cruise/strollers.ts'
import {publicPose,readPose} from '../src/world/talk/pair.ts'
import {selectWestStation} from '../src/world/homestead/station-layout.ts'
selectWestStation(true)
// Every place feet can get to from a start, on a coarse grid.
function reach(ground,from,cell=.2){
 const seen=new Map([['0,0',from]]),queue=[[0,0]]
 for(const [i,j] of queue)for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=(i+u)+','+(j+v),p={x:from.x+(i+u)*cell,z:from.z+(j+v)*cell};if(!seen.has(k)&&clearOn(ground,p.x,p.z)){seen.set(k,p);queue.push([i+u,j+v])}}
 return [...seen.values()]
}
test('the deck: round the terrace and past the funnels, never over the rail or through things',()=>{
 const all=reach('deck',aboardAt)
 for(const p of all){assert.ok(Math.abs(p.x)<3&&p.z>-14.8&&p.z<4.2);assert.ok(!(Math.abs(p.x)<1.25&&Math.abs(p.z-1.7)<1.75),'not in a funnel');assert.ok(!(p.x>.7&&p.x<1.62&&Math.abs(p.z+12.7)<1.45),'not in a bench')}
 for(const side of [-1,1])assert.ok(all.some(p=>p.x*side>2.3&&p.z>3.5),'the lane on side '+side)
 assert.ok(all.some(p=>p.z<-14.3)&&all.length*.04>40,'room to walk: '+all.length*.04)
 for(const p of all)for(const a of [0,1,2,3,4,5,6]){const q=step('deck',p,Math.sin(a)*.2,Math.cos(a)*.2);assert.ok(clearOn('deck',q.x,q.z))}
})
// A corner may be brushed by a few centimetres; a body is 30 wide.
const roughly=(g,x,z)=>[[0,0],[.06,0],[-.06,0],[0,.06],[0,-.06]].some(([a,b])=>clearOn(g,x+a,z+b))
test('from anywhere at a harbour there is a way to the ship in time',()=>{
 for(const [port,rest] of [['hill',hillRest],['front',frontRest]]){
  const all=reach(port,dock(port));assert.ok(all.length>200)
  for(const p of all.filter((_,i)=>i%37===0)){
   let here=p,length=0
   for(const q of route(port,p,dock(port))){const n=Math.ceil(Math.hypot(q.x-here.x,q.z-here.z)/.2);for(let i=1;i<n;i++)assert.ok(roughly(port,here.x+(q.x-here.x)*i/n,here.z+(q.z-here.z)*i/n),port);length+=Math.hypot(q.x-here.x,q.z-here.z);here=q}
   assert.ok(Math.hypot(here.x-dock(port).x,here.z-dock(port).z)<.01);assert.ok((length+8)/8.5<rest-3,port+' '+length)
  }
 }
 const s=shipAt(0,turnTime*2-5),end=crossing('hill').at(-1),q=onBoard(0,turnTime*2-5,end);assert.equal(s.port,'hill')
 assert.ok(Math.hypot(q.x-aboardAt.x,q.z-aboardAt.z)<.4,'the gangway lands at the gate')
})
test('a passenger on foot keeps the place on deck while the ship sails and turns',()=>{
 let t=20;const now=()=>t,crowd=strollers(now),feet=onFoot(crowd,now)
 feet.push(0,1);for(let i=0;i<20;i++){t+=.05;feet.tick(0,1,t)}
 feet.push(0,0);feet.tick(0,1,t+=.05);const [x,z]=feet.packet(0);assert.ok(clearOn('deck',x,z))
 for(;t<140;t+=.05){feet.tick(0,1,t);const [a,b,,i]=feet.packet(0);assert.deepEqual([a,b,i],[x,z,0]);assert.equal(feet.stride(),0)
  const w=feet.place(0),q=onBoard(0,t,w);assert.ok(Math.hypot(q.x-x,q.z-z)<.25&&Math.abs(q.y-ship.deck)<.25,'only the swell')}
})
test('getting up, waiting on foot and walking aboard at both harbours',()=>{
 for(const port of ['hill','front'])for(const role of [0,1,2,3,4]){
  let t=0;while(!(callAt(port,t).wait>5&&callAt(port,t+6).wait===0))t+=.25
  const now=()=>t,crowd=strollers(now),feet=onFoot(crowd,now),at=waitingSeat(port,role);let on=port,done
  feet.push(port==='hill'?-1:0,0);feet.tick(on,role,t);feet.push(0,1);for(let i=0;i<4;i++)feet.tick(on,role,t+=.05);feet.push(0,0)
  const p=feet.place(on);assert.ok(clearOn(port,p.x,p.z),port+role);assert.ok(Math.hypot(p.x-at.x,p.z-at.z)<3)
  assert.equal(feet.board(port,role,()=>{}),false,'no ship yet');while(callAt(port,t).wait>0)feet.tick(on,role,t+=.05)
  assert.ok(feet.board(port,role,i=>{done=i;on=i}))
  let before=feet.place(on),pet
  for(let n=0;n<400&&done===undefined;n++){feet.tick(on,role,t+=.05);const q=feet.place(on),b=crowd.pet(role,0,typeof on==='number'?petSeat(role,0):{...at});if(q){assert.ok(Math.hypot(q.x-before.x,q.z-before.z)<.7,'no jump');before=q}if(pet&&q)assert.ok(Math.hypot(b.x-pet.x,b.z-pet.z)<.8,'the pet walks too');pet=b}
  // On through the gate, each to a spot of their own.
  if(port==='hill'){for(let n=0;n<80;n++)feet.tick(on,role,t+=.05);const [x,z]=feet.packet(on);assert.ok(Math.hypot(x-inside(role).x,z-inside(role).z)<.05&&clearOn('deck',x,z))
   for(let k=0;k<5;k++){for(let n=0;n<30;n++){t+=.05;crowd.pet(role,k,petSeat(role,k))}const q=onBoard(on,t,crowd.pet(role,k,petSeat(role,k)));assert.ok(Math.abs(q.x)<3.2&&q.z>-15,'pet '+k+' is aboard')}}
  else assert.equal(feet.packet(on),undefined)
  assert.equal(done,callAt(port,t).ship);assert.ok(callAt(port,t).left>2.2,'before she casts off')
 }
})
test('pets come after in the same footsteps',()=>{
 const way=trail();for(let i=0;i<=20;i++)way.push({x:i*.2,y:0,z:0})
 assert.ok(Math.abs(way.back(1).x-3)<.01);assert.equal(way.back(9),undefined)
 let p={x:0,y:0,z:0,yaw:0,step:0};for(let i=0;i<60;i++)p=heel(p,way.back(1),.05);assert.ok(Math.abs(p.x-3)<.05)
})
test('friends hear of a walk on deck, and only of a possible one',()=>{
 const pose={role:2,zone:'home',seed:0,x:0,y:7,z:-200,yaw:0,wave:false,action:'',age:0,rail:true,deck:[2,-11,.5,1]}
 assert.deepEqual(publicPose(pose).deck,pose.deck);assert.ok(readPose(JSON.parse(JSON.stringify(publicPose(pose))),0))
 for(const deck of [[9,0,0,1],[0,0,0,2],[0,0,0],[NaN,0,0,1],'x'])assert.equal(readPose({...pose,deck},0),null)
 assert.equal(readPose({...pose,rail:undefined,deck:pose.deck},0),null)
})
test('the lens knows when a parasol or a funnel is in the way',()=>{
 assert.ok(hiddenOnDeck({x:-.2,z:-13},-1,0,.43));assert.ok(hiddenOnDeck({x:2.5,z:1.7},-1,0,.43));assert.ok(!hiddenOnDeck({x:2.4,z:-11},-1,0,.43))
 assert.ok(aboard(0,0,riderSeat(0)))
})
