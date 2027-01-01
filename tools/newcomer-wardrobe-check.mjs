// The three new pets in the built game's wardrobe, PC and phone size. Run `npm run build` first.
//   node tools/newcomer-wardrobe-check.mjs [2 or 3]
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {settlement} from '../src/world/land/settlement.ts'
import {newcomers} from '../src/world/pets/pet-looks.ts'
import {close,errors,open} from './seats-harness.mjs'
const me=Number(process.argv[2]??2),out='.local-only/newcomer-wardrobe'
await mkdir(out,{recursive:true})
try{
 for(const [name,size] of [['pc',{viewport:{width:1100,height:680}}],['phone',{viewport:{width:390,height:844},hasTouch:true}]]){
  const {p,context}=await open(me,{...settlement(null),miles:900,petRack:{owned:[3],wearing:{},trails:[],trail:-1}},size)
  await p.waitForFunction(()=>document.querySelector('#saveState')?.dataset.status==='saved',{},{timeout:60000})
  await p.click('#satchel');await p.click('[data-view=pets]')
  for(const id of newcomers){
   await p.locator(`[data-pet=${id}]`).click({timeout:20000});await p.waitForTimeout(1100)
   assert.equal(await p.locator('[data-outfit=sheep]').isVisible(),false,id)
   await p.screenshot({path:`${out}/${name}-${id}.png`})
  }
  // The second visit finds the clothes of the first still on.
  if(name==='pc')await p.locator('[data-shop-set="3"]').click();await p.waitForTimeout(900)
  await p.screenshot({path:`${out}/${name}-dressed.png`})
  assert.equal(await p.locator('[data-shop-set="3"]').getAttribute('aria-pressed'),'true',name);await p.waitForTimeout(2500)
  await context.close()
 }
 assert.deepEqual(errors,[]);console.log('PASS the newcomers dress in the wardrobe, and it is saved')
}finally{await close()}
