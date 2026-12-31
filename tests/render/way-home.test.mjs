import test from 'node:test'
import assert from 'node:assert/strict'
import {autoWalk} from '../../src/render/hud/autowalk.ts'

test('a player shut in on a travel island boards at once, while a blocked walk at home only says so',()=>{
 const old=globalThis.document
 globalThis.document={getElementById:()=>({classList:{add(){},remove(){}}})}
 try{
  for(const region of ['squirrel','home']){
   const actor=()=>({visible:true,position:{x:0,y:0,z:0},rotation:{y:0}}),notes=[]
   const route=autoWalk([actor(),actor()],[],()=>0,()=>{},text=>notes.push(text),()=>region,()=>0,()=>true,true,false,()=>true)
   let boarded=0
   route.dock(()=>{boarded++},true)
   assert.equal(route.busy(),false)
   assert.equal(boarded,region==='home'?0:1)
   assert.equal(notes.length,region==='home'?1:0)
  }
 }finally{if(old===undefined)delete globalThis.document;else globalThis.document=old}
})
