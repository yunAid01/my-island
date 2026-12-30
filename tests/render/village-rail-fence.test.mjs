import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3} from 'three'
import {villageFenceBays,villageFenceBlocked} from '../../src/world/island-rail/village-fence.ts'
import {villageRailFence} from '../../src/render/island-rail/village-fence.ts'
import {railNear,railAt,along,ahead} from '../../src/world/island-rail/line.ts'
import {railCrossings} from '../../src/world/island-rail/route.ts'
import {nearStop} from '../../src/world/island-rail/stops.ts'
import {districtLane} from '../../src/world/harbor/harbor-district.ts'
import {terrainMesh} from '../../src/render/land/garden-terrain-sample.ts'
import {clubHomes,currentClubHomes,clubDoor} from '../../src/world/residents/club/homes.ts'
import {selectHillHamlet} from '../../src/world/residents/club/hill-hamlet.ts'

test('relocated pads are no longer rendered; ordinary door geometry and actual current homes remain',()=>{
 const source=readFileSync(new URL('../../src/render/residents/club/houses.ts',import.meta.url),'utf8')
 assert.ok(!source.includes('club-green-'))
 assert.ok(source.includes('currentAllHomes()'))
 assert.ok(source.includes('hillHamletGround(home)'))
 assert.ok(source.includes('z+1+i*.46'))
 for(const mode of [0,4,5]){
  selectHillHamlet(mode)
  assert.equal(currentClubHomes().length,clubHomes.length)
  for(const h of currentClubHomes()){const p=clubDoor(h);assert.ok(!villageFenceBlocked(p.x,p.z),h.id)}
 }
 selectHillHamlet(0)
})
test('wood fence only borders residential track, keeps public path and crossings clear',()=>{
 assert.ok(villageFenceBays.length>=15&&villageFenceBays.length<=25)
 const grade=terrainMesh(false)
 for(const {a,b} of villageFenceBays){
  assert.ok(Math.abs(grade(a.x,a.z)-grade(b.x,b.z))<.6)
  for(let i=0;i<=8;i++){
   const x=a.x+(b.x-a.x)*i/8,z=a.z+(b.z-a.z)*i/8
   const q=railNear(x,z),p=railAt(q.s)
   assert.ok(x>31&&x<75&&z>p.z)
   assert.ok(q.d-.2>1.62*1.35+.4,'clear of train and ballast')
   assert.ok(!nearStop(x,z,2)&&!districtLane(x,z,2.25))
   assert.ok(railCrossings.every(g=>Math.abs(ahead(along(g),q.s))>6))
   assert.ok(villageFenceBlocked(x,z))
  }
 }
 for(const cross of railCrossings){
  const p=railAt(along(cross))
  for(let u=-5;u<=5;u+=.2)assert.ok(!villageFenceBlocked(p.x+u*Math.cos(p.yaw),p.z-u*Math.sin(p.yaw)))
 }
})
test('actual model is a single small grounded geometry with finite positions',()=>{
 const root=villageRailFence(),box=new Box3().setFromObject(root)
 assert.equal(root.children.length,1)
 const g=root.children[0].geometry
 assert.ok(g.attributes.position.count<60000)
 assert.ok(Array.from(g.attributes.position.array).every(Number.isFinite))
 assert.ok(box.min.x>31&&box.max.x<76&&box.min.y<0&&box.max.y<1.2)
})
