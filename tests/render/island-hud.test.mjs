import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {hudPhotos,islandHud} from '../../src/render/hud/island-hud.ts'
import {menuPhotos,photoAt} from '../../src/render/icons/menu-photo.ts'

test('the pocket controls each show their own photographed model even after labels change',()=>{
 const ids='tools satchel fish play wave leave zoom switch mapBtn openAtlas openIsleMap portGuide chatToggle residents quests openPost'.split(' ')
 const stamps=ids.map(key=>hudPhotos[key])
 for(const name of stamps)assert.ok(menuPhotos.includes(name),name)
 assert.equal(new Set(stamps.map(photoAt)).size,ids.length)
})
test('winter landing keeps accessible labels and one submit across both steps',async()=>{
 const html=await readFile('web/index.html','utf8')
 assert.match(html,/id="arrival"/)
 for(const id of ['pass','mode'])assert.match(html,new RegExp('<label for="'+id+'"'))
 assert.equal(html.slice(0,html.indexOf('</main>')).match(/type="submit"/g).length,1)
 assert.match(await readFile('web/arrival.css','utf8'),/prefers-reduced-motion/)
})

test('one local Korean face and its licence travel with the entrance and the private game',async()=>{
 const html=await readFile('web/index.html','utf8')
 assert.ok(html.includes('href="paper.css"'))
 const css=await readFile('web/paper.css','utf8')
 const font=await readFile('web/Jua-Regular.woff2')
 assert.equal(font.subarray(0,4).toString(),'wOF2')
 assert.ok(css.includes('--island-font:Jua,'))
 assert.ok(css.includes('/*Jua-OFL.txt*/')&&css.includes('Jua-Regular.woff2'))
 assert.ok((await readFile('web/Jua-OFL.txt','utf8')).includes('SIL OPEN FONT LICENSE'))
})

test('scenic view is explicit, reversible and leaves menu nodes in place',()=>{
 const attributes=new Map(),classes=new Set(),buttons=[]
 const game={classList:{toggle(name){if(classes.has(name)){classes.delete(name);return false}classes.add(name);return true}},querySelector:()=>null}
 const left={append(node){buttons.push(node)}}
 const previous=globalThis.document
 globalThis.document={
  head:{append(){}},
  getElementById:id=>id==='game'?game:id==='leftHUD'?left:buttons.find(b=>b.id===id)??null,
  createElement(tag){return tag==='button'?{setAttribute(k,v){attributes.set(k,v)}}:{}}
 }
 try{
  islandHud()
  assert.equal(buttons.length,1)
  assert.equal(attributes.get('aria-pressed'),'false')
  assert.equal(classes.size,0)
  buttons[0].onclick()
  assert.equal(classes.has('scenicHud'),true)
  assert.equal(attributes.get('aria-pressed'),'true')
  buttons[0].onclick()
  assert.equal(classes.size,0)
  assert.equal(attributes.get('aria-pressed'),'false')
  islandHud()
  assert.equal(buttons.length,1)
 }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous}
})
