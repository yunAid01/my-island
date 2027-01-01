import test from 'node:test'
import assert from 'node:assert/strict'
import {aimAt,direction,frameBox,screenAngle,throughLens,turnAim,zoomAim} from '../../src/world/photos/lens.ts'
import {interiorClear,interiors,entrance,nearestStand} from '../../src/world/shops/shop-interiors.ts'
import {photoLimits,wallMax} from '../../src/world/photos/album.js'
import {displayAt,displays,freeEnd,nameSize,spotSize,studioSite} from '../../src/world/photos/studio.ts'
import {hallCourts} from '../../src/world/harbor-town/cape-halls.ts'

const near=(a,b,by=1e-9)=>assert.ok(Math.abs(a-b)<by,a+' is not '+b)
test('the lens looks at what it is pointed at and stays within its reach',()=>{
 const d=direction(aimAt({x:1,y:1.6,z:1},{x:4,y:1.6,z:1}));near(d.x,1);near(d.y,0);near(d.z,0)
 assert.ok(turnAim({yaw:0,pitch:0,view:44},0,9).pitch<1);assert.ok(zoomAim({yaw:0,pitch:0,view:44},99).view>=18)
})
test('walking up on the stick goes away from the camera, whichever way it looks',()=>{
 for(const yaw of [0,1,2.5,-2]){const v=throughLens({x:0,z:-1},yaw);near(v.x,Math.sin(yaw));near(v.z,Math.cos(yaw))}
})
test('the photo frame fits above the buttons on every screen size',()=>{
 for(const [w,h] of [[1280,720],[1024,600],[390,844],[360,640],[844,390]])for(const tall of [true,false]){
  const b=frameBox(w,h,tall);near(b.width/b.height,tall?2/3:1.5,1e-6)
  assert.ok(b.left>=0&&b.top>=0&&b.left+b.width<=w&&b.top+b.height<=h-(h<500?66:132),`${w}x${h}`)
  assert.ok(screenAngle(44,h,b)<125)
 }
})
test('every stand in the studio can be reached from its door',()=>{
 const room=interiors.studio,start=entrance('studio'),seen=new Set(),todo=[[0,Math.round(start.z*5)]],met=new Set()
 while(todo.length){
  const [i,j]=todo.pop(),key=i+','+j;if(seen.has(key)||!interiorClear('studio',i/5,j/5))continue
  seen.add(key);const s=nearestStand('studio',i/5,j/5);if(s)met.add(room.stands.indexOf(s));todo.push([i+1,j],[i-1,j],[i,j+1],[i,j-1])
 }
 assert.deepEqual([...met].sort((a,b)=>a-b),room.stands.flatMap((s,i)=>s.label?[i]:[]))
 assert.ok(hallCourts.some(c=>Math.abs(c.back-studioSite.z-studioSite.d)<.01))
})
test('everybody has a frame for every photo they may hang',()=>{
 for(let n=1;n<=5;n++){
  const all=displays(n);assert.deepEqual(all.map(d=>d.seat),[...Array(n).keys()])
  const boxes=all.flatMap(d=>[...d.spots.map(p=>({...p,...spotSize})),{...d.name,...nameSize}])
  for(const d of all)assert.equal(d.spots.length,photoLimits(n).wall)
  assert.ok(n*photoLimits(n).wall<=wallMax)
  for(const [i,a] of boxes.entries()){assert.ok(Math.abs(a.x)+a.w/2<interiors.studio.x);for(const b of boxes.slice(i+1))assert.ok(Math.abs(a.x-b.x)>=(a.w+b.w)/2||Math.abs(a.y-b.y)>=(a.h+b.h)/2,n+' people: nothing overlaps')}
for(const d of all)for(const p of d.spots)assert.equal(displayAt(p.x,n),d.seat,'the rail opens the photos one stands before')
  const end=freeEnd(n);if(end)assert.ok(boxes.every(b=>end-1.05>b.x+b.w/2)&&end+1.05<interiors.studio.x)
 }
})
