import test from 'node:test'
import assert from 'node:assert/strict'
import {patterns} from '../src/render/parts/patterns.ts'

test('tailoring narrows at the collar and turns forward at the toe',()=>{
 function rings(part){
  const [n,encoded]=patterns[part]
  const bytes=Buffer.from(encoded,'base64')
  return Array.from({length:bytes.length/(6*n)},(_,i)=>{
   const coords=axis=>Array.from({length:n},(_,j)=>bytes.readInt16LE(6*(n*i+j)+axis)/10000)
   return {width:Math.max(...coords(0))-Math.min(...coords(0)),front:Math.max(...coords(4))}
  })
 }
 const shirt=rings('shirt'),shoe=rings('shoe')
 assert.ok(shirt.at(-1).width<shirt[2].width*.7)
 assert.ok(shoe[2].front>shoe.at(-1).front+.2)
})
