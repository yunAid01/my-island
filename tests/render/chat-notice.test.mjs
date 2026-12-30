import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chatNotice} from '../../src/render/talk/chat-notice.ts'

test('unread preview stays actionable while hovered or focused, and still expires when unattended',t=>{
 const saved={document:globalThis.document,window:globalThis.window,getComputedStyle:globalThis.getComputedStyle,innerWidth:globalThis.innerWidth,innerHeight:globalThis.innerHeight}
 t.after(()=>{for(const [key,value] of Object.entries(saved)){if(value===undefined)delete globalThis[key];else globalThis[key]=value}})
 const created=[],timers=new Map()
 let next=0,opened=0
 const rect={width:90,top:30,bottom:62,left:10,right:100}
 const button={id:'chatToggle',disabled:false,getBoundingClientRect:()=>rect}
 globalThis.document={hidden:false,activeElement:null,querySelector:()=>null,addEventListener(){},body:{append(){}},createElement(){
  const handlers={}
  const node={hidden:false,style:{},textContent:'',append(){},setAttribute(){},addEventListener(name,fn){handlers[name]=fn},handlers}
  created.push(node);return node
 }}
 globalThis.window={setTimeout(fn,ms){const id=++next;timers.set(id,{fn,ms});return id},clearTimeout(id){timers.delete(id)},addEventListener(){}}
 globalThis.getComputedStyle=()=>({visibility:'visible'});globalThis.innerWidth=1280;globalThis.innerHeight=800
 const notice=chatNotice(()=>button,()=>{opened++;notice.clear()})
 const card=created[0]
 notice.show('친구','안녕')
 assert.equal(card.hidden,false)
 assert.deepEqual([...timers.values()].map(x=>x.ms),[7000])
 card.handlers.pointerenter?.()
 assert.equal(timers.size,0,'advance must not dismiss a card the player is targeting')
 card.handlers.pointerleave?.()
 assert.deepEqual([...timers.values()].map(x=>x.ms),[7000])
 card.handlers.focus?.()
 assert.equal(timers.size,0,'keyboard focus must keep the action available')
 card.onclick()
 assert.equal(opened,1)
 assert.equal(card.hidden,true);assert.equal(timers.size,0)
})

test('chat preview animation does not move or scale its clickable hit area',()=>{
 const css=readFileSync('web/paper.css','utf8')
 assert.match(css,/#chatNotice\{animation:noticeFade/)
 assert.match(css,/@keyframes noticeFade\{from\{opacity:0\}\}/)
 assert.doesNotMatch(css,/\.unreadCount,#chatNotice\{animation:letterIn/)
})
