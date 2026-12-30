import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {projectFiles} from '../../tools/repo-map.mjs'
import {Color} from 'three'
import {palettes} from '../../src/render/land/land.ts'
import {paving} from '../../src/render/parts/surface.ts'

// Oklab: equal steps look equally different, whatever the hue.
function lab(hex){
 const {r,g,b}=new Color(hex)
 const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b)
 return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]
}
const chroma=hex=>Math.hypot(...lab(hex).slice(1))
const apart=(a,b)=>Math.hypot(...lab(a).map((v,i)=>v-lab(b)[i]))
test('no voyage island is more saturated than the home lawn',()=>{
 const home=chroma(palettes.home[2])
 for(const [id,colors] of Object.entries(palettes))for(const c of colors.slice(0,4))assert.ok(chroma(c)<=home+.002,id+' '+c.toString(16)+' '+chroma(c))
})
test('every path is a pale, quiet stone that still stands out from its ground',()=>{
 for(const [id,stone] of Object.entries(paving)){
  if(id==='home')continue
  assert.ok(lab(stone)[0]>.7&&chroma(stone)<.1,id)
  // The moon's shader repaints its ground far darker than the palette.
  if(id!=='moon')assert.ok(apart(stone,palettes[id][2])>.075,id+' '+apart(stone,palettes[id][2]))
 }
})
test('rocks and crowns are never faceted and dialogs rest on warm shade, not blurred glass',()=>{
 for(const name of projectFiles().filter(f=>f.startsWith('src/render/'))){
  if(!name.endsWith('.ts'))continue
  const code=readFileSync(name,'utf8')
  assert.ok(!/flatShading:true/.test(code),name)
  assert.ok(!/backdrop-filter:\s*blur/.test(code),name)
 }
 assert.ok(!/backdrop-filter:\s*blur/.test(readFileSync('web/index.html','utf8')))
})
