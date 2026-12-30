import {test} from 'node:test'
import assert from 'node:assert/strict'
import {milesChange,milesPurse,milesText} from '../../src/render/hud/miles-purse.ts'
import {lifeHud} from '../../tools/atelier/explore/life/hud.js'

test('miles read in groups of three and a change says which way it went',()=>{
 assert.equal(milesText(1234567),'1,234,567')
 assert.equal(milesChange(undefined,2000),'','coming in is not a gain')
 assert.equal(milesChange(2000,2000),'')
 assert.equal(milesChange(2000,2030),'+30')
 assert.equal(milesChange(2030,530),'−1,500')
 assert.equal(typeof lifeHud,'function','the far islands load the same coin')
})
test('the corner follows the purse of the world you are in',()=>{
 const node=()=>({kids:[],append(...k){this.kids.push(...k)},setAttribute(){},classList:{toggle(){}},textContent:'',className:''})
 const game=node(),before=[globalThis.document,globalThis.setInterval];let tick
 globalThis.document={getElementById:()=>game,createElement:node,head:node()}
 globalThis.setInterval=run=>{tick=run}
 try{
  let home={miles:2000}
  milesPurse(()=>home)
  const [amount,,moved]=game.kids[0].kids
  assert.equal(amount.textContent,'2,000');assert.equal(moved.className,'')
  home={miles:1500};tick()
  assert.equal(amount.textContent,'1,500');assert.equal(moved.textContent,'−500');assert.equal(moved.className,'on less')
  moved.className='';tick()
  assert.equal(moved.className,'','nothing moves while the purse rests')
 }finally{globalThis.document=before[0];globalThis.setInterval=before[1]}
})
