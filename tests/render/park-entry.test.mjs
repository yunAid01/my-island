import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Box3} from 'three'
import {rideAttendants} from '../../src/render/people/park-attendants.ts'
import {parkAttendants} from '../../src/world/park/park-social.ts'

test('entrance and attendant visibility agree; canopy stays beside the walking lane',()=>{
 const s=new Scene(),tick=rideAttendants(s)
 for(const a of parkAttendants){
  const gate=s.getObjectByName('park-entry-'+a.site)
  const staff=s.getObjectByName('park-attendant-'+a.site)
  assert.ok(gate&&staff)
  const bounds=new Box3().setFromObject(gate)
  assert.ok(bounds.min.x>a.x-.7)
  assert.ok(bounds.max.y>2.7&&bounds.max.y<3.4)
  assert.equal(gate.getObjectByName('park-entry-body-'+a.site).isMesh,true)
 }
 tick(0,undefined,site=>site>=4)
 for(const a of parkAttendants){
  assert.equal(s.getObjectByName('park-entry-'+a.site).visible,a.site>=4)
  assert.equal(s.getObjectByName('park-attendant-'+a.site).visible,a.site>=4)
 }
})
