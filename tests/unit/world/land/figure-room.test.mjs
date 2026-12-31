import test from 'node:test'
import assert from 'node:assert/strict'
import {figureSlide} from '../../../../src/world/land/figure-room.ts'
const box=(left,top,right,bottom)=>({left,top,right,bottom})

test('an open drawer on a phone lying down slides the character aside',()=>{
 const {x,y}=figureSlide(667,331,[box(286,75,658,265)])
 assert.ok(x>90&&x<=.3*667);assert.equal(y,0)
})
test('an open drawer on an upright phone lifts the character above it',()=>{
 const {x,y}=figureSlide(360,640,[box(15,256,351,516)])
 assert.equal(x,0);assert.ok(y>100&&y<=.24*640)
})
test('panels clear of the character leave the picture alone',()=>{
 assert.deepEqual(figureSlide(1920,1080,[box(1460,700,1880,860)]),{x:0,y:0})
 assert.deepEqual(figureSlide(390,844,[box(200,650,380,690)]),{x:0,y:0})
 assert.deepEqual(figureSlide(390,844,[]),{x:0,y:0})
})
