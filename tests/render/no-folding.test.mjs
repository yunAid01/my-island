import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {riseOnScroll} from '../../src/render/quests/scroll-reveal.ts'
// Requested by the owner: lists are scrolled through, never folded behind a toggle.
test('no window hides its contents behind a folding toggle',async()=>{
 const files=(await readdir('src/render',{recursive:true})).filter(f=>f.endsWith('.ts')).map(f=>'src/render/'+f)
 for(const f of [...files,'web/index.html'])assert.doesNotMatch(await readFile(f,'utf8'),/<details|<summary|createElement\('(details|summary)'\)/,f)
})
test('entries rise once as they come into view, and simply stand there without an observer',t=>{
 const item=()=>{const set=new Set();return {style:{},classList:{add:c=>set.add(c)},set}},a=item(),b=item()
 riseOnScroll({},[a])();assert.equal(a.set.size,0)
 let seen,left=[];const doc=globalThis.document
 globalThis.IntersectionObserver=class{constructor(f){seen=f}observe(){}unobserve(e){left.push(e)}disconnect(){left.push('all')}}
 globalThis.document={createElement:()=>({}),head:{append(){}}}
 t.after(()=>{delete globalThis.IntersectionObserver;globalThis.document=doc})
 const stop=riseOnScroll({},[a,b]);assert.ok(a.set.has('rise')&&!a.set.has('risen'))
 seen([{isIntersecting:true,target:a},{isIntersecting:false,target:b}]);assert.ok(a.set.has('risen')&&!b.set.has('risen'));assert.deepEqual(left,[a]);stop();assert.equal(left.at(-1),'all')
})
