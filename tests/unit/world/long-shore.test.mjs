import test from 'node:test'
import assert from 'node:assert/strict'
import {homeHeight} from '../../../src/world/homes/home.ts'
import {span} from '../../../src/world/land/scale.ts'
import {walkingGround} from '../../../src/world/travel/journey.ts'
import {boardwalks,boardwalkY,longBenches,longLanes,longShoreGap} from '../../../src/world/homestead/long-shore.ts'
import {wideBlocked} from '../../../src/world/homestead/reserved.ts'
import {longRestSeats,restSeatAt} from '../../../src/world/homestead/rest-seats.ts'
import {capeGap} from '../../../src/world/homestead/capes.ts'
import {capeTrees} from '../../../src/world/homestead/cape-trees.ts'
import {hillPier} from '../../../src/world/homestead/hill-park.ts'
import {berths} from '../../../src/world/harbor/marina.ts'
import {waterparkDeck} from '../../../src/world/waterpark/waterpark.ts'
import {changeDecor,freeGround,validDecor} from '../../../src/world/plaza/village-decor.ts'
import {validFreePlots} from '../../../src/world/farming/free-farm-save.js'
import {toSaved} from '../../../src/world/homestead/isle-frame.ts'
import {placeReach} from '../../../src/world/homes/home-bounds.js'

const at=(x,z)=>walkingGround('home',0,x,z),open=(x,z)=>at(x,z)!==null&&!wideBlocked(x,z)
test('every flagged walk is open from the old island to its far end without a jump',()=>{
 for(const lane of longLanes)for(let i=1;i<lane.length;i++){
  const [a,b]=lane[i-1],[c,d]=lane[i];let last
  for(let j=0;j<=100;j++){
   const x=a+(c-a)*j/100,z=b+(d-b)*j/100,y=at(x,z)
   assert.ok(open(x,z)&&(last===undefined||Math.abs(y-last)<.3),[x,z,y].join(','));last=y
  }
 }
 for(const [x,z] of [[-81,70],[-78,78],[72,96],[81,100.2]])assert.ok(open(x,z))
})
test('boardwalks lead from the fishing pier to the sand, over water and never through a rail',()=>{
 for(const b of boardwalks){
  const way=Math.sign(b.to-b.from);let last
  for(let s=-1.5;s<=Math.abs(b.to-b.from)+1.5;s+=.1){
   const x=b.from+way*s,y=at(x,b.z)
   assert.ok(y!==null&&(last===undefined||Math.abs(y-last)<.45),[x,b.z,y,last].join(','));last=y
  }
  assert.equal(at((b.from+b.to)/2,b.z+b.half+.3),null)
  assert.equal(boardwalkY((hillPier.left+hillPier.right)/2,b.z),undefined)
 }
})
test('the low land under the hill does not open a way up the cliff',()=>{
 for(let x=-45;x<=60;x+=.5)for(let z=-200;z<=-150;z+=.5){const y=at(x,z);if(y!==null&&longShoreGap(x,z)>0&&y<6)assert.ok(y<1||Math.abs(x-16)<4,[x,z,y].join(','))}
})
test('ships leave through the bay between the arms; the waterpark and the straits keep open water',()=>{
 const deep=(x,z)=>homeHeight(x/span,z/span)<-1.2
 for(const b of berths)for(let z=b.z;z<=b.z+30;z+=2)assert.ok(deep(b.x,z),b.id+' '+z)
 // Boats of four metres find the open sea from every berth without touching sand.
 const seen=new Set(['34,150']),queue=[[34,150]];let out=false
 for(const [x,z] of queue)for(const [a,b] of [[2,0],[-2,0],[0,2],[0,-2]]){
  const u=x+a,v=z+b,k=u+','+v
  if(v>214){out=true;continue}
  if(v<110||Math.abs(u)>120||seen.has(k)||![-4,0,4].every(m=>[-4,0,4].every(n=>deep(u+m,v+n))))continue
  seen.add(k);queue.push([u,v])
 }
 assert.ok(out);for(const b of berths)assert.ok([0,1].some(o=>[0,1].some(q=>seen.has((Math.floor(b.x/2)*2+o*2)+','+(140+q*2)))),b.id)
 for(let z=waterparkDeck.back;z<waterparkDeck.front;z++)assert.ok(longShoreGap(waterparkDeck.left,z)<-2)
 for(let x=-219;x<=219;x+=2)for(let z=60;z<=219;z+=2)assert.ok(!(longShoreGap(x,z)>0&&capeGap(x,z)>-4),x+','+z)
})
test('trees and benches root in the lawn, clear of the walks, and each bench seats two',()=>{
 for(const t of capeTrees)if(longShoreGap(t.x,t.z)>0)assert.ok(homeHeight(t.x/span,t.z/span)>-.15&&open(t.x+2,t.z),t.x+','+t.z)
 for(const [x,z] of longBenches)assert.ok(Math.abs(homeHeight(x/span,z/span))<.03,x+','+z)
 for(const s of longRestSeats)assert.equal(restSeatAt(s.x,s.z),s)
})
test('ornaments and beds may stand on the new land, and saves reach no further than the sheet',()=>{
 for(const [x,z] of [[-235,124],[262,90],[-72,150],[84,129],[-240,-90],[-26,-172]]){
  assert.ok(freeGround(x,z),x+','+z)
  const s={decor:[['bench']],freePlots:[],seeds:[0,0,0]}
  const p=toSaved(x,z);assert.equal(changeDecor(s,0,[p.x,p.z,0]),'');assert.ok(validDecor(s.decor))
 }
 const plot=x=>[{region:'home',seed:0,x,z:0,crop:-1,watered:-1,dug:true}]
 assert.ok(validFreePlots(plot(228))&&!validFreePlots(plot(231)))
 assert.ok(!validDecor([['bench',placeReach+1,0,0]]))
})
