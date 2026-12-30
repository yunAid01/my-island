import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement} from '../../../src/world/land/settlement.ts'
import {tendFree} from '../../../src/world/farming/free-farm.ts'
import {renderWorkshopPanel,freePage,meadowPage} from '../../../src/render/workshop/panel-content.ts'
import {selectGuestStorage} from '../../../src/render/online/island-storage.ts'

function content(page,patch,profile,garden){
 const s=settlement(null),freeCell={x:-30,z:-39}
 assert(tendFree(s,'home',0,freeCell,'dig',0,1))
 const ctx={onHome:()=>true,region:()=>'home',variant:()=>0,profile,garden}
 return renderWorkshopPanel({ctx,panel:{},s,owners:['a','b'],page,patch,seed:0,cell:0,treeKind:0,temporary:false,
  freeCell,plots:s.plots,farmTime:()=>0,freeObstacle:()=>false,riceBlocked:()=>false,nearest:()=>undefined,awayTree:()=>undefined}).content()
}
test('online UI clearly distinguishes a shared bed, an unavailable shared connection and private fields',()=>{
 selectGuestStorage(0)
 const offline=content(0,0,{},null)
 assert.match(offline,/공동 풍차밭 서버 연결/)
 assert.doesNotMatch(offline,/data-job="dig0"/)
 const shared=content(0,0,{},{})
 assert.match(shared,/주인끼리 동기화/)
 assert.match(shared,/data-job="dig0"/)
 assert.match(content(0,1,{},{}),/개인 저장 밭/)
 for(const kind of [freePage,meadowPage]){
  const html=content(kind,0,{},{})
  assert.match(html,/개인 저장 농지/)
  assert.match(html,/data-job="patch0"/)
 }
 selectGuestStorage(2)
 assert.match(content(0,0,{},{}) ,/손님끼리 동기화/)
 assert.doesNotMatch(content(0,0,null,null),/data-job="dig0"/)
 selectGuestStorage(-1)
 assert.match(content(0,0,null,null),/data-job="dig0"/)
})
