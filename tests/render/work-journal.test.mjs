import test from 'node:test'
import assert from 'node:assert/strict'
import {workJournal} from '../../src/render/quests/work-journal.ts'
import {toolTiles} from '../../src/render/hud/tool-menu.ts'

test('the journal installs once before the game builds the tool menu and inventory', t=>{
 const sheets=[]
 const old=globalThis.document
 t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document})
 globalThis.document={
  getElementById:id=>sheets.find(sheet=>sheet.id===id),
  createElement:tag=>({tag}),
  head:{append:sheet=>sheets.push(sheet)}
 }
 workJournal()
 workJournal()
 assert.equal(sheets.length,1)
 const [sheet]=sheets
 assert.equal(sheet.tag,'style')
 assert.match(sheet.textContent,/#fishBook .*\.toolSlots/)
 const art=new Set()
 const tiles=toolTiles({fish:'',tab1:'',tab2:'',tab0:'',tab3:'',satchel:''})
 for(const job of ['fish','tab1','tab2','satchel','tab3','tab0']){
  const photo=tiles.match(new RegExp('<button data-job="'+job+'"><span><svg class="menuPhoto"[^>]*--at:([\\d.]+%)'))
  assert.ok(photo,job)
  art.add(photo[1])
 }
 assert.equal(art.size,6)
})
