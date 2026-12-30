import test from 'node:test'
import assert from 'node:assert/strict'
import {questChapters,chapterStyle,chapterIndex} from '../../src/render/quests/quest-chapters.ts'

test('paper tabs show one section at a time and return to the first available section when a group disappears',t=>{
 const old={document:globalThis.document,HTMLDetailsElement:globalThis.HTMLDetailsElement,matchMedia:globalThis.matchMedia}
 t.after(()=>Object.assign(globalThis,old))
 globalThis.document={createElement:()=>({dataset:{},setAttribute(k,v){this[k]=v}})}
 globalThis.HTMLDetailsElement=class {}
 globalThis.matchMedia=()=>({matches:true})
 const nav={dataset:{},children:[],replaceChildren(){this.children=[]},append(x){this.children.push(x)}}
 const rows=['ready','active','life-evaluation','life-journey'].map(id=>({
  classList:{contains:key=>id===key},focus(){},scrollIntoView(){}
 }))
 const sheets={children:rows,scrollTop:24},draw=chapterIndex(nav,sheets)
 draw(questChapters(2,1,0,true))
 assert.deepEqual(rows.map(r=>r.hidden),[false,true,true,true])
 nav.onclick({target:{closest:()=>nav.children[1]}})
 assert.equal(nav.children[1]['aria-current'],'true')
 assert.deepEqual(rows.map(r=>r.hidden),[true,false,true,true])
 sheets.children=rows.filter((_,i)=>i!==1)
 draw(questChapters(3,0,0,true))
 assert.equal(rows[0].hidden,false)
 assert.equal(nav.children[0]['aria-current'],'true')
})
import {actionPage,actionPageSize} from '../../src/render/draw/bounded-actions.ts'
test('quest index includes only existing action chapters and retains both optional living journals',()=>{
 assert.deepEqual(questChapters(0,0,0,false),[])
 assert.deepEqual(questChapters(2,0,8,true).map(({key,count})=>[key,count]),[['ready',2],['done',8],['life-evaluation',undefined],['life-journey',undefined]])
 assert.match(chapterStyle,/min-height:44px/)
})
test('donation action pagination covers all owned species once without exceeding the display budget',()=>{
 const count=162,seen=[];for(let i=0;i<actionPage(count,0).pages;i++){const {start,end}=actionPage(count,i);assert.ok(end-start<=actionPageSize);for(let j=start;j<end;j++)seen.push(j)}
 assert.deepEqual(seen,Array.from({length:count},(_,i)=>i));assert.deepEqual(actionPage(0,99),{page:0,pages:1,start:0,end:0})
 assert.equal(actionPage(count,-1).page,0);assert.equal(actionPage(count,100).end,count)
})

test('chapter controls open the selected details, preserve reduced motion and do not replace unchanged controls',t=>{
 const old={document:globalThis.document,HTMLDetailsElement:globalThis.HTMLDetailsElement,matchMedia:globalThis.matchMedia};t.after(()=>Object.assign(globalThis,old))
 class Details{open=false;classList={contains:key=>key==='life-journey'};focus(options){this.focused=options};scrollIntoView(options){this.scrolled=options}}
 globalThis.HTMLDetailsElement=Details;globalThis.matchMedia=()=>({matches:true});globalThis.document={createElement:()=>({dataset:{}})}
 const target=new Details(),nav={dataset:{},children:[],replaceChildren(){this.children=[]},append(x){this.children.push(x)}}
 const draw=chapterIndex(nav,{children:[target]});const chapters=questChapters(0,0,0,true);draw(chapters);assert.equal(nav.children.length,2);const button=nav.children[1];draw(chapters);assert.equal(nav.children[1],button)
 nav.onclick({target:{closest:()=>button}});assert.equal(target.open,true);assert.equal(target.tabIndex,-1);assert.equal(target.focused.preventScroll,true);assert.equal(target.scrolled.behavior,'auto')
})
