import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {settlement} from '../src/world/land/settlement.ts'
import {close,errors,open} from './seats-harness.mjs'
// A long pet wardrobe slides up and down under a mouse drag; the drag dresses
// nobody, a plain click still does, and a finger keeps the browser's scrolling.
const out=process.env.CHECK_DIR??'private/pet-closet-drag'
await mkdir(out,{recursive:true})
const home=()=>({...settlement(null),miles:900,petRack:{owned:Array.from({length:14},(_,i)=>i),wearing:{},trails:[],trail:-1}})
const top=p=>p.evaluate(()=>document.querySelector('#fishBook .bagBody').scrollTop)
const worn=p=>p.evaluate(()=>document.querySelector('.coatOptions [aria-pressed=true]')?.textContent)
async function closet(screen){
 const {p,context}=await open(3,home(),screen)
 await p.waitForFunction(()=>document.querySelector('#saveState')?.dataset.status==='saved',{},{timeout:60000})
 await p.click('#satchel');await p.click('[data-view=pets]')
 await p.waitForSelector('[data-shop-set="3"]');await p.waitForTimeout(700)
 return {p,context}
}
async function pc(){
 const {p,context}=await closet({viewport:{width:1280,height:720}}),before=await worn(p)
 const row=await p.locator('.coatOptions button:visible').nth(3).boundingBox(),x=row.x+row.width/2,y=row.y+20
 await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,y-60,{steps:4});await p.mouse.move(x,y-190,{steps:8})
 await p.waitForTimeout(200);assert.ok(await top(p)>150,'drag up scrolls down');await p.mouse.up()
 assert.equal(await worn(p),before,'a drag dresses nobody')
 const stage=await p.locator('.petStage').boundingBox(),body=await p.locator('#fishBook .bagBody').boundingBox()
 assert.ok(stage.y>=body.y-1,'the pet stays in view')
 await p.screenshot({path:out+'/pc.png'})
 const at=await top(p)
 await p.mouse.move(x,y-150);await p.mouse.down();await p.mouse.move(x,y,{steps:8});await p.waitForTimeout(200);await p.mouse.up()
 assert.ok(await top(p)<at-100,'drag down scrolls back')
 await p.locator('[data-shop-set="3"]').click();await p.waitForTimeout(200)
 assert.notEqual(await worn(p),before,'a click still dresses')
 const still=await top(p)
 await p.mouse.move(stage.x+200,stage.y+60);await p.mouse.down();await p.mouse.move(stage.x+290,stage.y+140,{steps:5});await p.mouse.up()
 assert.equal(await top(p),still,'the pet itself turns instead')
 await context.close()
}
async function phone(){
 const {p,context}=await closet({viewport:{width:390,height:760},hasTouch:true,isMobile:true}),before=await worn(p)
 const cdp=await context.newCDPSession(p)
 for(const [sel,least] of [['.petStage',60],['.coatOptions [data-shop-set="3"]',60]]){
  await p.evaluate(()=>{document.querySelector('#fishBook .bagBody').scrollTop=0})
  const b=await p.locator(sel).boundingBox(),x=b.x+b.width/2,y=Math.min(b.y+b.height/2,600)
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
  for(let i=1;i<=10;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-i*14}]})
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await p.waitForTimeout(400);assert.ok(await top(p)>least,'a finger scrolls from '+sel)
 }
 assert.equal(await worn(p),before)
 await p.screenshot({path:out+'/phone.png'});await context.close()
}
try{
 const only=process.argv[2]
 if(only!=='phone')await pc()
 if(only!=='pc')await phone()
 assert.deepEqual(errors,[])
 console.log('PASS the pet wardrobe slides under mouse and finger')
}finally{await close()}
