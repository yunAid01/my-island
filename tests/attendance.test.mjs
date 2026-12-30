import test from 'node:test'
import assert from 'node:assert/strict'
import {attendanceStatus,stampAttendance,claimAttendance,validAttendance} from '../src/world/quests/attendance.js'
import {settlement} from '../src/world/land/settlement.ts'
const base=Date.parse('2026-12-25T05:00:00+09:00'),day=86400000
test('cumulative attendance is counted once per island day, no skipped-day or rollback bonus',()=>{
 const s=settlement(null)
 assert.equal(stampAttendance(s,base),true)
 assert.equal(stampAttendance(s,base+23*3600000),false)
 assert.equal(stampAttendance(s,base-day),false)
 assert.equal(stampAttendance(s,base+20*day),true)
 assert.equal(s.attendance.count,2)
 assert.equal(attendanceStatus(s.attendance,base+20*day).canStamp,false)
 assert.deepEqual(settlement(JSON.stringify(s)).attendance,s.attendance)
})
test('seven, fourteen and thirty cumulative visits earn actual non-expiring single-claim keepsakes',()=>{
 const s=settlement(null)
 for(let i=0;i<6;i++)stampAttendance(s,base+i*2*day)
 assert.equal(claimAttendance(s,0),false)
 stampAttendance(s,base+12*day)
 assert.equal(claimAttendance(s,0).day,7)
 assert.equal(claimAttendance(s,0),false)
 for(let i=7;i<30;i++)stampAttendance(s,base+i*2*day)
 assert.equal(claimAttendance(s,1).day,14);assert.equal(claimAttendance(s,2).day,30)
 const saved=settlement(JSON.stringify(s))
 assert.equal(saved.attendance.claims,7)
 assert.deepEqual(attendanceStatus(saved.attendance,base+1000*day).gifts.map(g=>g.claimed),[true,true,true])
 assert.equal(validAttendance({last:20800,count:1,claims:7}),false)
})