import test from 'node:test'
import assert from 'node:assert/strict'
import {readAccountRoom} from '../src/app/session/account-house-observation.ts'
import {firstSpace} from '../src/world/furniture/furniture.ts'
import {housePlan} from '../src/world/homes/house-plan.ts'
const piece=firstSpace(housePlan(1,0),[],2),finish={wall:1,floor:1,quilt:1,rug:1,bedside:1,cabinet:1,desk:1}
const raw={owner:4,revision:2,level:1,rooms:[{room:0,finish,pieces:[piece]},{room:1,finish:null,pieces:[]}]}
test('visitor renderer only accepts exact same-owner newer validated room design',()=>{
 const s=readAccountRoom(raw,4,1);assert.deepEqual(s.rooms[0].pieces,[piece]);assert.equal(s.rooms[0].wall,1)
 assert.equal(readAccountRoom(raw,4,2),null);assert.equal(readAccountRoom(raw,3,0),null)
 for(const malicious of [{...raw,private:'secret'},{...raw,rooms:[{...raw.rooms[0],secret:true},raw.rooms[1]]},
  {...raw,rooms:[{...raw.rooms[0],finish:{...finish,wall:9}},raw.rooms[1]]},
  {...raw,rooms:[{...raw.rooms[0],pieces:[{...piece,x:99}]},raw.rooms[1]]},
  {...raw,rooms:[{...raw.rooms[0],pieces:[piece,piece]},raw.rooms[1]]},
  {...raw,rooms:[{...raw.rooms[0],pieces:[{...piece,private:'secret'}]},raw.rooms[1]]}])
  assert.equal(readAccountRoom(malicious,4,0),null)
})
