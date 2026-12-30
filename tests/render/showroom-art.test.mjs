import test from 'node:test'
import assert from 'node:assert/strict'
import {showroomLook} from '../../src/render/homes/showroom-art.ts'

test('shop window lighting follows KST rather than the device timezone',()=>{
 for(const [time,phase] of [['05:59','night'],['06:00','dusk'],['08:00','day'],['16:00','dusk'],['19:00','night']]){
  assert.deepEqual(showroomLook(Date.parse('2026-12-25T'+time+':00+09:00')),{winter:true,phase})
 }
 assert.deepEqual(showroomLook(Date.parse('2027-07-01T12:00:00+09:00')),{winter:false,phase:'day'})
})
