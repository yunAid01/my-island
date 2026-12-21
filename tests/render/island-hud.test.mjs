import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {hudArt} from '../../src/render/island-hud.ts'

test('the pocket controls have a distinct illustrated stamp even after labels change',()=>{
 const ids='tools satchel fish play wave leave zoom switch mapBtn openAtlas openIsleMap portGuide chatToggle residents quests openPost'.split(' ')
 const stamps=ids.map(key=>hudArt[key])
 for(const svg of stamps)assert.match(svg,/^<svg /)
 assert.equal(new Set(stamps).size,ids.length)
})
test('winter landing keeps accessible labels and one submit across both steps',async()=>{
 const html=await readFile('web/index.html','utf8')
 assert.match(html,/id="arrival"/)
 for(const id of ['pass','mode'])assert.match(html,new RegExp('<label for="'+id+'"'))
 assert.equal(html.slice(0,html.indexOf('</main>')).match(/type="submit"/g).length,1)
 assert.match(await readFile('web/arrival.css','utf8'),/prefers-reduced-motion/)
})
