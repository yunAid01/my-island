import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
// Requested by the owner: lists are scrolled through, never folded behind a toggle.
test('no window hides its contents behind a folding toggle',async()=>{
 const files=(await readdir('src/render',{recursive:true})).filter(f=>f.endsWith('.ts')).map(f=>'src/render/'+f)
 for(const f of [...files,'web/index.html'])assert.doesNotMatch(await readFile(f,'utf8'),/<details|<summary|createElement\('(details|summary)'\)/,f)
})
