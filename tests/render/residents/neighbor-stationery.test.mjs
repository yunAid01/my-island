import test from 'node:test'
import assert from 'node:assert/strict'
import {residents} from '../../../src/world/residents/roster/neighbors.ts'
import {neighborStationery} from '../../../src/render/residents/dialogue/neighbor-stationery.ts'

test('the village address book installs once and keeps a different illustration for each home',()=>{
 const styles=[]
 const ownerDocument={
  getElementById:id=>styles.find(s=>s.id===id),
  createElement:tag=>({tag}),
  head:{append:s=>styles.push(s)}
 }
 const dialog={ownerDocument}
 neighborStationery(dialog)
 neighborStationery(dialog)
 assert.equal(styles.length,1)
 const css=styles[0].textContent
 const illustrations=residents.map(([spec])=>{
  const line=css.split('\n').find(l=>l.includes('li[data-neighbor="'+spec.id+'"]'))
  assert.ok(line)
  const svg=decodeURIComponent(line.match(/data:image\/svg\+xml,([^"]+)/)[1])
  assert.match(svg,/^<svg /)
  assert.doesNotMatch(svg,/href=|<script|<text/)
  assert.ok(css.includes('.talking[data-neighbor="'+spec.id+'"]'))
  return svg
 })
 assert.equal(new Set(illustrations).size,residents.length)
 assert.ok(css.includes('#neighborPanel:not(.cottage)'))
 assert.ok(css.includes('prefers-reduced-motion'))
})
