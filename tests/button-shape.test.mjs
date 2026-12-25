import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {projectFiles} from '../tools/repo-map.mjs'

// Text buttons share one shape: a 10-14px rounded card with a raised lower lip.
const files=['web/index.html',...projectFiles().filter(f=>f.startsWith('src/render/')&&f.endsWith('.ts')&&!/-data|-mesh/.test(f))]
const rules=[]
for(const file of files){
 const text=readFileSync(file,'utf8')
 for(const m of text.matchAll(/border-radius:(\d+)px/g)){
  const open=text.lastIndexOf('{',m.index)
  const from=Math.max(...'}{`\n'.split('').map(c=>text.lastIndexOf(c,open-1)))
  rules.push({file,selector:text.slice(from+1,open).trim(),radius:Number(m[1])})
 }
}
test('no text button falls back to a pill',()=>{
 const pills=rules.filter(r=>/(^|[\s,>])button(\[[^\]]*\])?$/.test(r.selector)&&r.radius>14)
 assert.deepEqual(pills,[])
 assert.equal(rules.filter(r=>r.radius>=999).length,0)
})
test('the everyday buttons named in the finish review are raised cards',()=>{
 for(const name of ['#handTools','.emptyHand','.pocketLinks button','.fieldActions button','button,input']){
  const rule=rules.find(r=>r.selector.endsWith(name))
  assert.ok(rule&&rule.radius>=10&&rule.radius<=14,name)
 }
 const css=readFileSync('src/render/pocket/style.ts','utf8')
 for(const name of ['.pocketHint .emptyHand{','.pocketLinks button{'])
  assert.match(css.slice(css.indexOf(name)).split('}')[0],/box-shadow:0 2px 0/)
})
