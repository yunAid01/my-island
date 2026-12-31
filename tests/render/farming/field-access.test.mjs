import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement} from '../../../src/world/land/settlement.ts'
import {tendFree} from '../../../src/world/farming/free-farm.ts'
import {renderWorkshopPanel,freePage} from '../../../src/render/workshop/panel-content.ts'
import {selectGuestStorage} from '../../../src/render/online/island-storage.ts'

function content(page,slot,profile,garden){
 const s=settlement(null),freeCell={x:-30,z:-39}
 assert(tendFree(s,'home',0,freeCell,'dig',0,1))
 const ctx={onHome:()=>true,region:()=>'home',variant:()=>0,profile,garden}
 return renderWorkshopPanel({ctx,panel:{},s,owners:['a','b'],page,slot,seed:0,treeKind:0,temporary:false,
  freeCell,plots:s.plots,farmTime:()=>0,freeObstacle:()=>false,awayTree:()=>undefined}).content()
}
test('the farm page tells the shared row, a lost connection and one\'s own beds apart',()=>{
 selectGuestStorage(0)
 const offline=content(0,0,{},null)
 assert.match(offline,/친구와 이어지면/)
 assert.doesNotMatch(offline,/data-job="dig0"/)
 const shared=content(0,0,{},{})
 assert.match(shared,/친구와 함께 돌보는 밭/)
 assert.match(shared,/data-job="dig0"/)
 const own=content(0,4,{},{})
 assert.match(own,/나만 돌보는 밭/)
 assert.match(own,/data-job="dig4"/)
 const html=content(freePage,0,{},{})
 assert.match(html,/개인 저장 농지/)
 assert.match(html,/data-job="area1"/)
 selectGuestStorage(2)
 assert.doesNotMatch(content(0,0,null,null),/data-job="dig0"/)
 selectGuestStorage(-1)
 assert.match(content(0,0,null,null),/data-job="dig0"/)
})
