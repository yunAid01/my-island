import test from 'node:test'
import assert from 'node:assert/strict'
import {guideVoice,guideSay,guideCheck} from '../src/world/park/park-voices.ts'
import {parkAttendants} from '../src/world/park/park-social.ts'

const sites=[...parkAttendants.map(a=>a.site),16,17]
test('every park guide has a name and a voice of their own',()=>{
 const names=sites.map(s=>guideVoice(s).name)
 assert.equal(new Set(names).size,names.length,'names are unique')
 const greets=sites.map(s=>guideVoice(s).greet[0])
 assert.equal(new Set(greets).size,greets.length,'no two guides open the same way')
 const checks=sites.map(s=>guideCheck(s))
 assert.equal(new Set(checks).size,checks.length,'safety checks are said differently')
 for(const s of sites){
  const v=guideVoice(s)
  assert.ok(v.greet.length>=2,'a guide has more than one line: '+s)
  for(const l of [...v.greet,v.check])assert.ok(l.length>4&&l.length<=70,l)
 }
})
test('a guide line is tagged with their name and rotates with each visit',()=>{
 const a=guideSay(8,0),b=guideSay(8,1)
 assert.ok(a.startsWith(guideVoice(8).name+': '))
 assert.notEqual(a,b)
 assert.equal(guideSay(8,guideVoice(8).greet.length),a)
 assert.equal(guideSay(8,-1),guideSay(8,guideVoice(8).greet.length-1))
})
