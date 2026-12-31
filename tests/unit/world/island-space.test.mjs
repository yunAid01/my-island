import test from 'node:test'
import assert from 'node:assert/strict'
import {tower} from '../../../src/world/homestead/lighthouse.ts'
import {walkingGround} from '../../../src/world/travel/journey.ts'
import {capeGap,capes} from '../../../src/world/homestead/capes.ts'
import {roadBridges,roadDeck} from '../../../src/world/homestead/roads.ts'
import {freeGround} from '../../../src/world/plaza/village-decor.ts'

// Same 2 m survey on 68b044e, in square metres. Count walking surfaces including
// piers and platforms, before movable furniture and temporary obstructions.
test('a longer middle island, and four homes with twice their old room',()=>{
 // Lawn alone is close to double; the wide new beaches come on top.
 const before=[31096,2684,2824,2764,2612],area=before.map(()=>0)
 for(let x=-315;x<=315;x+=2)for(let z=-219;z<=219;z+=2){
  if(walkingGround('home',0,x,z)===null)continue
  const i=capeGap(x,z)>-3?1+(x>0?1:0)+(z<0?2:0):0
  area[i]+=4
 }
 // The sports ground and the bridges and rock of the lighthouse are part of it.
 assert.ok(Math.abs(area[0]/before[0]-2.155)<.03,area.join(','))
 for(let i=1;i<5;i++)assert.ok(Math.abs(area[i]/before[i]-2.67)<.15,area.join(','))
})

test('west and east meadows cross the former coastline inside the extended loop',()=>{
 for(const line of [[[-53,-14],[-78,-14],[-77,-16]], [[77,18],[94,18],[98,15]]]){
  for(let i=1;i<line.length;i++){
   const [a,b]=line[i-1],[c,d]=line[i]
   let last
   for(let j=0;j<=200;j++){
    const x=a+(c-a)*j/200,z=b+(d-b)*j/200,y=walkingGround('home',0,x,z)
    assert.ok(y!==null&&(last===undefined||Math.abs(last-y)<.35),[x,z,y].join(','))
    last=y
   }
  }
  assert.ok(freeGround(...line.at(-1)),line.at(-1).join(','))
 }
 // Keep a channel around the jetty, the lighthouse, and between the four homes.
 for(const [x,z] of [[68.6,112],[140,-160],[0,149],[-127,12],[144,11],[-110,-87],[113,112]])
  assert.equal(walkingGround('home',0,x,z),null,[x,z].join(','))
})

test('each home moved out to sea and still has a continuous deck across the strait',()=>{
 for(const c of capes)assert.ok(Math.abs(c.x)>=140&&Math.abs(c.z)>=60)
 const bridges=roadBridges()
 assert.equal(bridges.length,4)
 for(const {line} of bridges){
  for(const [i,[x,z]] of line.entries()){
   assert.ok(Number.isFinite(roadDeck(x,z)),x+','+z)
   // Bridge planks use the same metre-spaced samples as the foot collision.
   if(i)assert.ok(Math.abs(Math.hypot(x-line[i-1][0],z-line[i-1][1])-1)<.05)
  }
 }
})

test('the lighthouse has open sea on the side facing the northeast home and its bridge',()=>{
 assert.ok(tower.z<-150&&capes[3].z>-80&&capes[3].x>160)
 for(let i=0;i<90;i++){
  const a=Math.PI*2*i/90
  const x=tower.x+38*Math.cos(a),z=tower.z+38*Math.sin(a)
  assert.ok(capeGap(x,z)<-3)
 }
 for(const b of roadBridges())for(const [x,z] of b.line)assert.ok(Math.hypot(x-tower.x,z-tower.z)>35)
})
