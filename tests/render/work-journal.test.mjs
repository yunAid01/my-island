import test from 'node:test'
import assert from 'node:assert/strict'
import {workJournal} from '../../src/render/work-journal.ts'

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
 for(const job of ['fish','tab1','tab2','satchel','tab3','tab0']){
  const icon=sheet.textContent.match(new RegExp('#studio .toolTiles button\\[data-job="'+job+'"\\][^{]*\\{[^}]*url\\("([^"]+)"'))
  assert.ok(icon,job)
  assert.match(decodeURIComponent(icon[1]),/<svg .*<path /)
  art.add(icon[1])
 }
 assert.equal(art.size,6)
})
