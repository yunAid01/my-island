import test from 'node:test'
import assert from 'node:assert/strict'
import {postOffice} from '../../src/render/shops/post-office.ts'
import {ui} from './post-office-fixture.mjs'
import {mailStyles} from '../../src/world/mail/mail-style.js'
import {envelopeFor,stampFor} from '../../src/render/mail/mail-stationery.ts'
const flush=()=>new Promise(resolve=>setImmediate(resolve))
test('six unique stationery designs and legacy fallbacks render without user-supplied markup',()=>{
 assert.equal(mailStyles.length,6)
 assert.equal(new Set(mailStyles.map(envelopeFor)).size,6)
 assert.equal(new Set(mailStyles.map(stampFor)).size,6)
 assert.equal(envelopeFor('<svg>'),envelopeFor('cream'))
})
test('village theme and text drafts stay independent, sent paper matches received envelope, private mail unchanged',async t=>{
 const d=ui(t),sent=[]
 const village={read:async()=>({letters:[{id:'new',role:1,to:0,text:'styled letter',time:100,style:'ocean'},
 {id:'old',role:2,to:0,text:'old letter',time:50},{id:'other',role:1,to:2,text:'hidden letter',time:70,style:'woodland'}]}),
 send:async(...args)=>{sent.push(args);return ''},remove:async()=>''}
 const pair={online:true,read:async()=>({letters:[]}),send:async(...args)=>{sent.push(args);return ''},remove:async()=>''}
 const office=postOffice(pair,()=>0,()=>{},undefined,village)
 office.show(1)
 const choices=()=>d.nodes().filter(n=>n.dataset.mailChoice)
 assert.equal(choices().length,6)
 choices().find(n=>n.dataset.mailChoice==='ocean').onclick()
 assert.equal(d.find('paper').dataset.mailStyle,'ocean')
 d.write('blue draft');office.close()
 office.show(2)
 assert.equal(d.find('paper').dataset.mailStyle,'cream')
 office.close();office.show(1,true)
 assert.equal(choices().length,0)
 office.close();office.show(1)
 assert.equal(d.find('paper').dataset.mailStyle,'ocean')
 assert.equal(d.find('words').value,'blue draft')
 d.click('save');await flush()
 assert.deepEqual(sent,[['blue draft',1,'ocean']])
 assert.equal(d.find('receipt').dataset.mailStyle,'ocean')
 office.close();office.show(0);await flush()
 const envelopes=d.nodes().filter(n=>n.className==='envelope')
 assert.deepEqual(envelopes.map(e=>e.dataset.mailStyle),['ocean','cream'])
 assert.doesNotMatch(d.text(),/hidden letter/)
 envelopes[0].onclick()
 assert.equal(d.find('paper').dataset.mailStyle,'ocean')
 assert.match(d.text(),/styled letter/)
})
