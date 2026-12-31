import test from 'node:test'
import assert from 'node:assert/strict'
import {toolGuide} from '../../src/render/forge/equip-menu.ts'
import {toolPhoto} from '../../src/render/icons/tool-photo.ts'
import {order,toolKey} from '../../src/world/wardrobe/bag.ts'
import {settlement} from '../../src/world/land/settlement.ts'

test('tool hints point at the actual action button even when a weapon has been upgraded',t=>{
 const stock=settlement(null)
 stock.axe=stock.can=true
 stock.forged=['sword','spear']
 const real=globalThis.document,photos=new Set()
 globalThis.document={createElement:()=>({style:{}}),head:{append(){}}}
 t.after(()=>{globalThis.document=real})
 for(const [i,id] of order.entries()){
  const guide=toolGuide(id,stock)
  assert.equal(guide.key,toolKey(i))
  assert.equal(guide.disabled,false)
  const photo=toolPhoto(id)
  assert.equal(photo.className,'toolSprite')
  photos.add(photo.style.backgroundPosition)
  assert.match(guide.desc,/F/)
  if(id==='sword'||id==='spear'){
   assert.match(guide.label,/\+1/)
   assert.match(guide.desc,/공격/)
  }
 }
 assert.equal(photos.size,order.length)
 assert.equal(toolGuide('',stock).key,'0')
})

test('locked tools give a recipe route and the actual shop price',()=>{
 const stock=settlement(null)
 for(const id of ['axe','can']){
  const guide=toolGuide(id,stock)
  assert.ok(guide.disabled)
  assert.match(guide.desc,/제작대/)
  assert.match(guide.desc,/F/)
  assert.ok(guide.desc.includes('상점'))
  assert.ok(guide.desc.includes(guide.price+'마일'))
 }
})
