import test from 'node:test'
import assert from 'node:assert/strict'
import {monthlyGuide} from '../src/world/quests/seasonal-guide.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {attendanceStatus} from '../src/world/quests/attendance.js'
import {wishStatus} from '../src/world/quests/life-calendar.js'
const kst=s=>Date.parse(s+'+09:00')
test('monthly invitations rotate exactly at the existing 05:00 KST island day',()=>{
 const earlier=monthlyGuide(kst('2027-01-01T04:59:59.999'))
 assert.equal(earlier.year,2026);assert.equal(earlier.month,12)
 const later=monthlyGuide(kst('2027-01-01T05:00:00'))
 assert.equal(later.year,2027);assert.equal(later.month,1)
 assert.notEqual(earlier.title,later.title)
 const titles=new Set()
 for(let m=1;m<=12;m++){
  const now=kst('2027-'+String(m).padStart(2,'0')+'-01T05:00:00')
  const entry=monthlyGuide(now)
  assert.equal(entry.month,m);assert.ok(entry.title&&entry.activity&&entry.place)
  if(m>1)assert.equal(monthlyGuide(now-1).month,m-1)
  titles.add(entry.title)
 }
 assert.equal(titles.size,12)
 assert.equal(monthlyGuide(NaN),undefined)
})
test('monthly guidance is read-only and independent of attendance or wishes',()=>{
 const now=kst('2026-12-25T19:00:00'),save=settlement(null)
 const before=JSON.stringify(save),attendance=attendanceStatus(save.attendance,now),wish=wishStatus(save.starlight,now)
 const first=monthlyGuide(now);first.title='modified result'
 assert.notEqual(monthlyGuide(now).title,first.title)
 assert.equal(JSON.stringify(save),before)
 assert.deepEqual(attendanceStatus(save.attendance,now),attendance)
 assert.equal(wishStatus(save.starlight,now),wish)
})
