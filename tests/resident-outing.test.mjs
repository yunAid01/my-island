import test from 'node:test'
import assert from 'node:assert/strict'
import {mysteryActions} from '../src/render/residents/dialogue/living-controls.ts'
import {livingOpportunity} from '../src/world/residents/life/living-plan.ts'
import {contextAt} from '../src/world/residents/dialogue/context-talk.ts'
import {cast} from '../src/world/residents/dialogue/living-cast.ts'

test('resident conversation suggests a weather-safe outing without starting it',t=>{
 const old=globalThis.islandClimate
 t.after(()=>{if(old)globalThis.islandClimate=old;else delete globalThis.islandClimate})
 for(const hour of [1,12]){
  const time=Date.UTC(2026,11,29,hour-9),weather={code:63}
  globalThis.islandClimate={now:()=>time,weather:()=>weather}
  const plan=livingOpportunity('fixture',contextAt(time,weather))
  const actions=mysteryActions('jiwon',undefined,'fixture')
  const hint=actions.find(a=>a.text==='지금은 뭐 하면 좋을까?')
  assert.ok(hint?.stays)
  const line=hint.run()
  for(const id of plan.members)assert.ok(line.includes(cast[id][0]))
  assert.match(line,hour===1?/집에서|쉬어/:/집에서|가게|쉬어|반려동물/)
  assert.equal(line,hint.run())
 }
})
